"use server";
import { Prisma, VStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

/** Content edits (questions, patterns, theory) are limited to the OWNER account. */
async function requireOwner() {
  const u = await requireUser();
  if (u.role !== "OWNER") throw new Error("Only the owner account can edit bank content.");
  return u;
}

const vs = z.nativeEnum(VStatus);
const qSchema = z.object({
  id: z.string(),
  text: z.string().min(1),
  options: z.string(),
  correctKey: z.string().max(4).optional(),
  answerNote: z.string().optional(),
  solution: z.string().optional(),
  shortMethod: z.string().optional(),
  altSolution: z.string().optional(),
  hint: z.string().optional(),
  difficulty: z.string().optional(),
  textStatus: vs, optionsStatus: vs, answerStatus: vs, solutionStatus: vs, sourceStatus: vs,
  reviewNote: z.string().optional(),
});

/** Parses "key | text" lines (or "(1) text") into the option list. */
function parseOptions(raw: string) {
  return raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l, i) => {
    const m = l.match(/^\(?([0-9a-dA-D])\)?\s*[|.)]\s*(.*)$/);
    return m ? { key: m[1].toLowerCase(), text: m[2].trim() } : { key: String(i + 1), text: l };
  });
}

export async function saveQuestion(_: unknown, fd: FormData) {
  await requireOwner();
  const p = qSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  const d = p.data;
  const options = parseOptions(d.options);
  if (options.length < 2) return { error: "At least two options are needed (one per line: `1 | text`)." };
  const key = d.correctKey?.trim() || null;
  if (key && !options.some((o) => o.key === key)) return { error: `Answer key "${key}" is not one of the option keys.` };
  const prev = await db.question.findUniqueOrThrow({ where: { id: d.id }, select: { solution: true, solutionOrigin: true } });
  const solution = d.solution?.trim() || null;
  await db.question.update({
    where: { id: d.id },
    data: {
      text: d.text.trim(), options, correctKey: key, answerNote: d.answerNote?.trim() || null, solution,
      shortMethod: d.shortMethod?.trim() || null, altSolution: d.altSolution?.trim() || null, hint: d.hint?.trim() || null,
      difficulty: d.difficulty ? Number(d.difficulty) : null,
      solutionOrigin: solution !== prev.solution ? (solution ? "manual" : null) : prev.solutionOrigin,
      textStatus: d.textStatus, optionsStatus: d.optionsStatus, answerStatus: key ? d.answerStatus : (d.answerStatus === "UNRESOLVED" ? "UNRESOLVED" : "MISSING"),
      solutionStatus: solution ? d.solutionStatus : "MISSING", sourceStatus: d.sourceStatus, reviewNote: d.reviewNote?.trim() || null,
    },
  });
  revalidatePath(`/questions/${d.id}`);
  return { ok: "Saved." };
}

/** One-click "I checked this against the PDF page" for every extracted facet. */
export async function markVerifiedPdf(fd: FormData) {
  await requireOwner();
  const id = String(fd.get("id"));
  const q = await db.question.findUniqueOrThrow({ where: { id } });
  const up = (s: VStatus) => (s === "EXTRACTED" || s === "NEEDS_REVIEW" ? "VERIFIED_PDF" : s);
  await db.question.update({
    where: { id },
    data: {
      textStatus: up(q.textStatus), optionsStatus: up(q.optionsStatus), sourceStatus: up(q.sourceStatus),
      answerStatus: q.correctKey ? up(q.answerStatus) : q.answerStatus,
      solutionStatus: q.solution && q.solutionOrigin === "pdf" ? up(q.solutionStatus) : q.solutionStatus,
      reviewNote: null,
    },
  });
  revalidatePath(`/questions/${id}`);
  revalidatePath("/review");
}

export async function addExternalRef(fd: FormData) {
  await requireOwner();
  const id = String(fd.get("id"));
  const url = String(fd.get("url") ?? "").trim();
  if (!/^https?:\/\//.test(url)) return;
  const q = await db.question.findUniqueOrThrow({ where: { id }, select: { externalRefs: true } });
  const refs = (q.externalRefs as Prisma.JsonArray) ?? [];
  refs.push({ url, title: String(fd.get("title") ?? ""), note: String(fd.get("note") ?? ""), checkedAt: new Date().toISOString() });
  await db.question.update({ where: { id }, data: { externalRefs: refs } });
  revalidatePath(`/questions/${id}`);
}

export async function linkPattern(fd: FormData) {
  await requireOwner();
  const questionId = String(fd.get("id"));
  const patternId = String(fd.get("patternId") ?? "");
  if (!patternId) return;
  if (fd.get("remove")) await db.questionPattern.deleteMany({ where: { questionId, patternId } });
  else await db.questionPattern.upsert({ where: { questionId_patternId: { questionId, patternId } }, create: { questionId, patternId, origin: "manual" }, update: { origin: "manual", confidence: 1 } });
  revalidatePath(`/questions/${questionId}`);
}

export async function unlinkDuplicate(fd: FormData) {
  await requireOwner();
  const id = String(fd.get("id"));
  await db.question.update({ where: { id }, data: { duplicateOfId: null, similarity: null } });
  revalidatePath(`/questions/${id}`);
}

const theorySchema = z.object({
  id: z.string().optional(),
  subject: z.enum(["MATH", "ENGLISH", "GA", "REASONING", "COMPUTER"]),
  kind: z.enum(["CONCEPT", "FORMULA", "RULE", "SHORTCUT", "FACT", "EXCEPTION", "MISTAKE", "CONFUSABLE", "VOCAB", "CUSTOM"]),
  customKind: z.string().max(40).optional(),
  chapterId: z.string().optional(),
  imageKey: z.string().optional(),
  title: z.string().min(2),
  body: z.string().min(1),
  example: z.string().optional(),
  recallPrompt: z.string().optional(),
  sourceNote: z.string().optional(),
  verified: z.string().optional(),
  timeSensitive: z.string().optional(),
  asOf: z.string().optional(),
});

export async function saveTheory(_: unknown, fd: FormData) {
  const u = await requireUser();
  const p = theorySchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  const d = p.data;
  const subject = await db.subject.findUniqueOrThrow({ where: { code: d.subject } });
  if (d.kind === "CUSTOM" && !d.customKind?.trim()) return { error: "Give your custom kind a label." };
  const chapter = d.chapterId ? await db.chapter.findFirst({ where: { id: d.chapterId, subjectId: subject.id } }) : null;
  const prevImage = d.id ? (await db.theoryItem.findUnique({ where: { id: d.id }, select: { imageKey: true } }))?.imageKey : null;
  const img = d.imageKey?.trim() || null;
  if (img && img !== prevImage && !img.startsWith(`user/${u.id}/`)) return { error: "Invalid image." };
  const data = {
    subjectId: subject.id, kind: d.kind, customKind: d.kind === "CUSTOM" ? d.customKind!.trim() : null, chapterId: chapter?.id ?? null, imageKey: img, title: d.title.trim(), body: d.body, example: d.example ?? "", recallPrompt: d.recallPrompt ?? "",
    sourceNote: d.sourceNote ?? "", verified: u.role === "OWNER" && d.verified === "on", timeSensitive: d.timeSensitive === "on",
    asOf: d.asOf ? new Date(d.asOf) : null,
  };
  let slug: string;
  if (d.id) {
    if (u.role !== "OWNER") return { error: "Only the owner can edit theory." };
    slug = (await db.theoryItem.update({ where: { id: d.id }, data })).slug;
  } else {
    slug = `${d.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50)}-${Date.now().toString(36)}`;
    await db.theoryItem.create({ data: { ...data, slug, origin: "user" } });
  }
  revalidatePath("/theory");
  return { ok: "Saved.", slug };
}

/** Owner can delete theory items that came from users or the AI drafts (curated seed items stay). */
export async function deleteTheory(fd: FormData) {
  await requireOwner();
  const id = String(fd.get("id"));
  await db.theoryItem.deleteMany({ where: { id, origin: { in: ["user", "ai"] } } });
  revalidatePath("/theory");
  const { redirect } = await import("next/navigation");
  redirect("/theory");
}

"use server";
import { SubjectCode } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { buildMock, FULL_KINDS, KIND_LABEL, MockConfig, Selection } from "@/lib/mock";
import { textOk } from "@/lib/text-status";

const NAMES: Record<string, string> = { MATH: "Mathematics", REASONING: "Reasoning", ENGLISH: "English", GA: "General Awareness", COMPUTER: "Computer Knowledge" };
const fail = (e: Error) => redirect(`/mocks?error=${encodeURIComponent(e.message)}`);

async function nextSeq(userId: string, kind: string) {
  const last = await db.mockAttempt.aggregate({ where: { userId, kind, retakeOf: null }, _max: { seq: true } });
  return (last._max.seq ?? 0) + 1;
}

/** One-click full mock ("Tier-I Mock test 7"): fresh questions every time, never repeated across full mocks. */
export async function startFullMock(fd: FormData) {
  const u = await requireUser();
  const kind = String(fd.get("kind")) === "tier2" ? "tier2" : "tier1";
  const t = await db.mockTemplate.findFirst({ where: { kind, official: true }, orderBy: { createdAt: "desc" } });
  if (!t) fail(new Error("No official template for this tier. Run npm run db:seed."));
  const seq = await nextSeq(u.id, kind);
  const m = await buildMock(u.id, `${KIND_LABEL[kind]} Mock test ${seq}`, t!.config as unknown as MockConfig, { templateId: t!.id, kind, seq }).catch((e: Error) => e);
  if (m instanceof Error) fail(m);
  redirect(`/mocks/${(m as { id: string }).id}`);
}

export async function startTemplateMock(fd: FormData) {
  const u = await requireUser();
  const t = await db.mockTemplate.findUniqueOrThrow({ where: { id: String(fd.get("templateId")) } });
  const kind = FULL_KINDS.includes(t.kind) ? t.kind : t.kind === "errors" ? "errors" : t.kind === "sectional" ? "sectional" : "custom";
  const seq = FULL_KINDS.includes(kind) ? await nextSeq(u.id, kind) : null;
  const title = seq ? `${KIND_LABEL[kind]} Mock test ${seq}` : t.name;
  const m = await buildMock(u.id, title, t.config as unknown as MockConfig, { templateId: t.id, kind, seq }).catch((e: Error) => e);
  if (m instanceof Error) fail(m);
  redirect(`/mocks/${(m as { id: string }).id}`);
}

function customConfig(fd: FormData): { cfg: MockConfig; name: string } {
  const marks = Number(fd.get("marks") ?? 3) || 3;
  const negative = Number(fd.get("negative") ?? 1);
  const lock = fd.get("sectionLock") === "on";
  const sections = (["MATH", "REASONING", "ENGLISH", "GA", "COMPUTER"] as SubjectCode[])
    .map((s) => ({
      key: s.toLowerCase(), name: NAMES[s], subject: s, count: Math.min(200, Number(fd.get(`count_${s}`) ?? 0) || 0),
      marks: s === "COMPUTER" ? 3 : marks, negative: s === "COMPUTER" ? 1 : Number.isFinite(negative) ? negative : 1,
      ...(lock ? { minutes: Math.max(1, Number(fd.get(`min_${s}`) ?? 15) || 15) } : {}),
    }))
    .filter((s) => s.count > 0);
  if (!sections.length) redirect("/mocks?error=Choose%20at%20least%20one%20section");
  return {
    name: String(fd.get("name") || "Custom mock"),
    cfg: {
      durationMin: lock ? sections.reduce((a, s) => a + (s.minutes ?? 0), 0) : Math.max(1, Math.min(300, Number(fd.get("duration") ?? 30) || 30)),
      sections, sectionLock: lock, noPause: fd.get("noPause") === "on",
      selection: (String(fd.get("selection") || "unattempted-first") as Selection), blueprint: fd.get("blueprint") === "on",
      yearFrom: Number(fd.get("yearFrom")) || undefined, yearTo: Number(fd.get("yearTo")) || undefined,
      tiers: fd.getAll("tier").map(Number).filter((n) => n > 0),
    },
  };
}

/** Custom mock: per-subject counts (Computer included), chapters, patterns, year range, pool, timing and lock are all editable. */
export async function startCustomMock(fd: FormData) {
  const u = await requireUser();
  const { cfg, name } = customConfig(fd);
  const chapterIds = fd.getAll("chapter").map(String).filter(Boolean);
  const patternIds = fd.getAll("pattern").map(String).filter(Boolean);
  if (chapterIds.length || patternIds.length) {
    const [chs, pts] = await Promise.all([
      db.chapter.findMany({ where: { id: { in: chapterIds } }, select: { id: true, subject: { select: { code: true } } } }),
      db.pattern.findMany({ where: { id: { in: patternIds } }, select: { id: true, subject: { select: { code: true } } } }),
    ]);
    for (const s of cfg.sections) {
      const c = chs.filter((x) => x.subject.code === s.subject).map((x) => x.id);
      const p = pts.filter((x) => x.subject.code === s.subject).map((x) => x.id);
      if (c.length) s.chapterIds = c;
      if (p.length) s.patternIds = p;
    }
  }
  if (fd.get("save") === "on") {
    await db.mockTemplate.create({ data: { name, kind: "custom", userId: u.id, config: cfg as object, sourceNote: "Saved from the custom builder." } });
  }
  const m = await buildMock(u.id, name, cfg, { kind: cfg.selection === "errors" ? "errors" : "custom" }).catch((e: Error) => e);
  if (m instanceof Error) fail(m);
  redirect(`/mocks/${(m as { id: string }).id}`);
}

/** Retake the same questions as a separate attempt; the first attempt's score stays as it was. */
export async function retakeMock(fd: FormData) {
  const u = await requireUser();
  const src = await db.mockAttempt.findFirstOrThrow({ where: { id: String(fd.get("id")), userId: u.id } });
  const root = src.retakeOf ?? src.id;
  const n = (await db.mockAttempt.count({ where: { userId: u.id, OR: [{ id: root }, { retakeOf: root }] } })) + 1;
  const cfg = src.config as unknown as MockConfig;
  const base = src.title.replace(/ — retake \d+$/, "");
  const m = await buildMock(u.id, `${base} — retake ${n - 1}`, cfg, { kind: "retake", retakeOf: root, questionIds: src.questionIds, layout: cfg.layout, attemptNo: n, templateId: src.templateId ?? undefined });
  redirect(`/mocks/${m.id}`);
}

export async function deleteMockAttempt(fd: FormData) {
  const u = await requireUser();
  const id = String(fd.get("id"));
  await db.attempt.updateMany({ where: { mockAttemptId: id, userId: u.id }, data: { mockAttemptId: null } });
  await db.mockAttempt.deleteMany({ where: { id, userId: u.id } });
  revalidatePath("/mocks");
}

export async function deleteTemplate(fd: FormData) {
  const u = await requireUser();
  const id = String(fd.get("id"));
  const t = await db.mockTemplate.findUnique({ where: { id } });
  if (!t) return;
  if (t.userId !== u.id && u.role !== "OWNER") return;
  await db.mockAttempt.updateMany({ where: { templateId: id }, data: { templateId: null } });
  await db.mockTemplate.delete({ where: { id } });
  revalidatePath("/mocks");
}

export async function saveTemplateConfig(fd: FormData) {
  const u = await requireUser();
  const id = String(fd.get("id"));
  const t = await db.mockTemplate.findUnique({ where: { id } });
  if (!t || (t.userId !== u.id && u.role !== "OWNER")) return;
  try {
    const cfg = JSON.parse(String(fd.get("config"))) as MockConfig;
    if (!Array.isArray(cfg.sections) || !cfg.durationMin) throw new Error("bad");
    await db.mockTemplate.update({ where: { id }, data: { name: String(fd.get("name") || t.name), config: cfg as object, sourceNote: String(fd.get("sourceNote") ?? "") } });
  } catch {
    redirect(`/mocks?tab=templates&error=${encodeURIComponent("Template config must be valid JSON with durationMin and sections")}`);
  }
  redirect("/mocks?tab=templates");
}

/**
 * Timed simulation of one official CGL shift (recorded in mock history as kind "paper").
 * Sections follow the 2026 sectional timing; GA is included where it was imported from an official-paper PDF.
 */
export async function startPaperMock(fd: FormData) {
  const u = await requireUser();
  const paper = String(fd.get("paper"));
  const qs = await db.question.findMany({
    where: { AND: textOk(settingsOf(u).skipUnverified), examRaw: paper, sourceSection: { in: ["dataset:ssc-all-exam", "pdf:official-paper"] }, textStatus: { not: "UNRESOLVED" }, correctKey: { not: null } },
    select: { id: true, examTier: true, subject: { select: { code: true, order: true } } }, orderBy: { code: "asc" },
  });
  if (!qs.length) fail(new Error("No answerable questions in this paper."));
  const tier2 = qs.some((q) => q.examTier === 2);
  const T2MIN: Record<string, number> = { MATH: 30, REASONING: 30, ENGLISH: 40, GA: 20, COMPUTER: 15 };
  const order = ["REASONING", "GA", "MATH", "ENGLISH", "COMPUTER"];
  const t2order = ["MATH", "REASONING", "ENGLISH", "GA", "COMPUTER"];
  const subjects = [...new Set(qs.map((q) => q.subject.code))].sort((a, b) => (tier2 ? t2order : order).indexOf(a) - (tier2 ? t2order : order).indexOf(b));
  const layout = subjects.map((s) => ({ key: s.toLowerCase(), ids: qs.filter((q) => q.subject.code === s).map((q) => q.id) }));
  const sections = subjects.map((s, i) => ({
    key: s.toLowerCase(), name: NAMES[s], subject: s as SubjectCode, count: layout[i].ids.length,
    marks: tier2 ? 3 : 2, negative: tier2 ? 1 : 0.5, minutes: tier2 ? T2MIN[s] : 15,
  }));
  const cfg: MockConfig = { durationMin: sections.reduce((a, s) => a + s.minutes, 0), sections, sectionLock: fd.get("lock") !== "off", noPause: true, layout };
  const m = await buildMock(u.id, paper, cfg, { kind: "paper", questionIds: layout.flatMap((l) => l.ids), layout });
  redirect(`/mocks/${m.id}`);
}

"use server";
import { ErrorCategory } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorWhere } from "@/lib/error-query";
import { buildMock } from "@/lib/mock";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
function spOf(fd: FormData) {
  const out: Record<string, string[]> = {};
  for (const [k, v] of new URLSearchParams(str(fd, "query"))) (out[k] ??= []).push(v);
  return out;
}

export async function updateError(fd: FormData) {
  const u = await requireUser();
  const cat = str(fd, "category");
  const sev = str(fd, "severity");
  const resolved = fd.has("resolved") ? fd.get("resolved") === "1" : undefined;
  await db.errorEntry.updateMany({
    where: { id: str(fd, "id"), userId: u.id },
    data: {
      ...(fd.has("remember") ? { remember: str(fd, "remember") } : {}),
      ...(fd.has("trap") ? { trap: str(fd, "trap") } : {}),
      ...(fd.has("note") ? { note: str(fd, "note") } : {}),
      ...(cat && cat in ErrorCategory ? { category: cat as ErrorCategory } : {}),
      ...(["red", "yellow", "green"].includes(sev) ? { severity: sev } : {}),
      ...(resolved != null ? { resolved, resolvedAt: resolved ? new Date() : null, ...(resolved ? { severity: "green" } : { cleanStreak: 0 }) } : {}),
    },
  });
  revalidatePath("/errors");
}

export async function deleteError(fd: FormData) {
  const u = await requireUser();
  await db.errorEntry.deleteMany({ where: { id: str(fd, "id"), userId: u.id } });
  revalidatePath("/errors");
}

/** Turns an entry into a flashcard: question on the front, answer + my fix + trap on the back. */
export async function errorToFlashcard(fd: FormData) {
  const u = await requireUser();
  const e = await db.errorEntry.findFirst({ where: { id: str(fd, "id"), userId: u.id }, include: { question: { include: { subject: true } } } });
  if (!e) return;
  const q = e.question;
  const ans = (q.options as { key: string; text: string }[]).find((o) => o.key === q.correctKey);
  const back = [`**Answer: ${ans?.text ?? "(key unknown)"}**`, e.remember && `**My fix:** ${e.remember}`, e.trap && `**Trap:** ${e.trap}`, (q.solution ?? "").slice(0, 500)].filter(Boolean).join("\n\n");
  await db.flashcard.create({ data: { userId: u.id, questionId: q.id, deck: "Error fixes", subject: q.subject.code, chapterId: q.chapterId, front: q.text, back } });
  revalidatePath("/errors");
}

/** Bulk: make every matching question due now so it appears in today's revision. */
export async function errorsToRevision(fd: FormData) {
  const u = await requireUser();
  const rows = await db.errorEntry.findMany({ where: errorWhere(u.id, spOf(fd), settingsOf(u).skipUnverified), select: { questionId: true }, take: 500 });
  const now = new Date();
  for (const r of rows) {
    await db.questionState.upsert({
      where: { userId_questionId: { userId: u.id, questionId: r.questionId } },
      create: { userId: u.id, questionId: r.questionId, dueAt: now, manualDue: true },
      update: { dueAt: now, manualDue: true, suspended: false, retiredAt: null },
    });
  }
  redirect(`/revision?pushed=${rows.length}`);
}

/** Bulk: a timed mini-mock (+2/−0.5, 36 s per question) from the matching mistakes. */
export async function errorsMiniMock(fd: FormData) {
  const u = await requireUser();
  const n = Math.min(100, Math.max(5, Number(fd.get("count") ?? 25) || 25));
  const rows = await db.errorEntry.findMany({
    where: { ...errorWhere(u.id, spOf(fd), settingsOf(u).skipUnverified), question: { ...(errorWhere(u.id, spOf(fd), settingsOf(u).skipUnverified).question as object), correctKey: { not: null } } },
    orderBy: [{ severity: "asc" }, { wrongCount: "desc" }], take: n, select: { questionId: true, question: { select: { subject: { select: { code: true } } } } },
  });
  if (!rows.length) redirect("/errors?empty=1");
  const bySubj = new Map<string, string[]>();
  for (const r of rows) bySubj.set(r.question.subject.code, [...(bySubj.get(r.question.subject.code) ?? []), r.questionId]);
  const sections = [...bySubj.entries()].map(([subject, ids]) => ({ key: subject.toLowerCase(), name: subject, subject: subject as never, count: ids.length, marks: 2, negative: 0.5 }));
  const layout = [...bySubj.entries()].map(([subject, ids]) => ({ key: subject.toLowerCase(), ids }));
  const m = await buildMock(u.id, `Error mini-mock (${rows.length} Q)`, { durationMin: Math.ceil(rows.length * 0.6), sections, selection: "errors", layout }, { kind: "errors", questionIds: layout.flatMap((l) => l.ids), layout });
  redirect(`/mocks/${m.id}`);
}

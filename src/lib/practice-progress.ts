import "server-only";
import { db } from "./db";
import { TEXT_UNVERIFIED } from "./text-status";

/** An answer already given in a practice set, in the shape the player keeps. */
export type SavedResult = { correct: boolean | null; selected: string | null; timeMs: number; restored: true };
type SessionLike = { id: string; mode: string; filters: unknown; questionIds: string[] };

/** A chosen question, or a set made of unverified ones on purpose, is never thinned out. */
const keepsUnverified = (s: SessionLike) =>
  s.mode === "single" || /verification=(text_unverified|needs_review)/.test((s.filters as { query?: string } | null)?.query ?? "");

/** Everything needed to reopen a set where it was left: its questions, the unverified ones and the answers so far. */
export async function sessionProgress(userId: string, s: SessionLike) {
  const [unverified, attempts] = await Promise.all([
    keepsUnverified(s) ? [] : db.question.findMany({ where: { AND: [{ id: { in: s.questionIds } }, TEXT_UNVERIFIED] }, select: { id: true } }),
    db.attempt.findMany({ where: { userId, sessionId: s.id }, orderBy: { createdAt: "asc" }, select: { questionId: true, isCorrect: true, selectedKey: true, timeMs: true } }),
  ]);
  const results: Record<string, SavedResult> = {};
  for (const a of attempts) results[a.questionId] = { correct: a.isCorrect, selected: a.selectedKey, timeMs: a.timeMs, restored: true };
  return { ids: s.questionIds, unverified: unverified.map((q) => q.id), results };
}

/** For lists: how many questions of each set are answered, and how many are still open (hidden ones not counted). */
export async function sessionCounts(userId: string, sessions: SessionLike[], skipUnverified: boolean) {
  const out = new Map<string, { answered: number; left: number }>();
  if (!sessions.length) return out;
  const [attempts, unverified] = await Promise.all([
    db.attempt.findMany({ where: { userId, sessionId: { in: sessions.map((s) => s.id) } }, distinct: ["sessionId", "questionId"], select: { sessionId: true, questionId: true } }),
    skipUnverified ? db.question.findMany({ where: { AND: [{ id: { in: [...new Set(sessions.flatMap((s) => s.questionIds))] } }, TEXT_UNVERIFIED] }, select: { id: true } }) : [],
  ]);
  const bad = new Set(unverified.map((q) => q.id));
  for (const s of sessions) {
    const done = new Set(attempts.filter((a) => a.sessionId === s.id).map((a) => a.questionId));
    const keep = keepsUnverified(s);
    out.set(s.id, { answered: s.questionIds.filter((q) => done.has(q)).length, left: s.questionIds.filter((q) => !done.has(q) && (keep || !bad.has(q))).length });
  }
  return out;
}

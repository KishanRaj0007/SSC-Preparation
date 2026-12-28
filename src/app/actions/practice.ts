"use server";
import { revalidatePath } from "next/cache";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { sessionCounts } from "@/lib/practice-progress";

/** Deletes a practice session from the list. Its attempts stay in your history (they are real answers). */
export async function deletePracticeSession(fd: FormData) {
  const u = await requireUser();
  const id = String(fd.get("id"));
  await db.attempt.updateMany({ where: { sessionId: id, userId: u.id }, data: { sessionId: null } });
  await db.practiceSession.deleteMany({ where: { id, userId: u.id } });
  revalidatePath("/practice");
}

/** Clears every finished session (or all sessions older than a week) from the list. */
export async function clearPracticeSessions(fd: FormData) {
  const u = await requireUser();
  const old = fd.get("scope") === "old";
  const rows = await db.practiceSession.findMany({ where: { userId: u.id, ...(old ? { startedAt: { lt: new Date(Date.now() - 7 * 864e5) } } : {}) }, select: { id: true, mode: true, filters: true, questionIds: true } });
  const counts = await sessionCounts(u.id, rows, settingsOf(u).skipUnverified);
  const ids = rows.filter((r) => old || !counts.get(r.id)?.left).map((r) => r.id);
  await db.attempt.updateMany({ where: { sessionId: { in: ids }, userId: u.id }, data: { sessionId: null } });
  await db.practiceSession.deleteMany({ where: { id: { in: ids }, userId: u.id } });
  revalidatePath("/practice");
}

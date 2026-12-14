"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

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
  const rows = await db.practiceSession.findMany({ where: { userId: u.id, ...(old ? { startedAt: { lt: new Date(Date.now() - 7 * 864e5) } } : {}) }, select: { id: true, position: true, questionIds: true } });
  const ids = rows.filter((r) => old || r.position >= r.questionIds.length).map((r) => r.id);
  await db.attempt.updateMany({ where: { sessionId: { in: ids }, userId: u.id }, data: { sessionId: null } });
  await db.practiceSession.deleteMany({ where: { id: { in: ids }, userId: u.id } });
  revalidatePath("/practice");
}

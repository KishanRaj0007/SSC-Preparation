import "server-only";
import { db } from "./db";

/**
 * Personal JSON backup: everything you did (attempts, progress, errors, notes, cards, plans, mocks, settings),
 * plus, for the OWNER, edits to the shared question bank and custom theory.
 * NOT included: the 29k imported questions themselves, PDFs and page pictures (those live in the database dump
 * and the storage folder; see Settings → "JSON backup vs database dump").
 */
export async function buildBackup(user: { id: string; email: string; name: string | null; role: string; settings: unknown }) {
  const w = { userId: user.id };
  const [questionStates, practiceSessions, attempts, errors, notes, flashcards, theoryStates, planTasks, planRoutines, studyLogs, mockAttempts, typingResults, collections, myTemplates] = await Promise.all([
    db.questionState.findMany({ where: w }), db.practiceSession.findMany({ where: w }), db.attempt.findMany({ where: w }), db.errorEntry.findMany({ where: w }),
    db.note.findMany({ where: w }), db.flashcard.findMany({ where: w }), db.theoryState.findMany({ where: w }), db.planTask.findMany({ where: w }),
    db.planRoutine.findMany({ where: w }), db.studyLog.findMany({ where: w }), db.mockAttempt.findMany({ where: w }), db.typingResult.findMany({ where: w }),
    db.collection.findMany({ where: w, include: { items: true } }), db.mockTemplate.findMany({ where: w }),
  ]);
  const goalPlan = await db.$queryRaw`SELECT * FROM "GoalPlan" WHERE "userId"=${user.id}`;
  const goalDays = await db.$queryRaw`SELECT * FROM "GoalDay" WHERE "userId"=${user.id}`;
  let owner = {};
  if (user.role === "OWNER") {
    const questionEdits = await db.question.findMany({
      where: { OR: [{ textStatus: { in: ["VERIFIED", "VERIFIED_PDF"] } }, { answerStatus: { in: ["VERIFIED", "VERIFIED_PDF", "EXTERNAL", "GENERATED"] } }, { solutionOrigin: { in: ["manual", "ai", "external"] } }] },
      select: { code: true, text: true, options: true, correctKey: true, answerNote: true, solution: true, shortMethod: true, altSolution: true, hint: true, solutionOrigin: true, difficulty: true,
        textStatus: true, optionsStatus: true, answerStatus: true, solutionStatus: true, sourceStatus: true, reviewNote: true, externalRefs: true },
    });
    const theory = await db.theoryItem.findMany({ where: { OR: [{ origin: "user" }, { verified: true }] }, include: { subject: { select: { code: true } } } });
    const mockTemplates = await db.mockTemplate.findMany({ where: { userId: null } });
    owner = { questionEdits, theory, mockTemplates };
  }
  return {
    format: "ssc-prep-backup", version: 2, exportedAt: new Date(), user: { email: user.email, name: user.name, settings: user.settings },
    questionStates, practiceSessions, attempts, errors, notes, flashcards, theoryStates, planTasks, planRoutines, studyLogs, mockAttempts, typingResults, collections, myTemplates, goalPlan, goalDays, ...owner,
  };
}

export const backupJson = (b: unknown) => JSON.stringify(b);
export const backupName = () => `ssc-backup-${new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 16).replace(/[T:]/g, "-")}.json`;

/** Remembers when the last JSON backup was taken (one input of the "stale backup" warning). */
export async function markBackedUp(user: { id: string; settings: unknown }, target: "download" | "drive", bytes: number, fileName: string, ok = true, message?: string) {
  await db.backupRun.create({ data: { userId: user.id, target, kind: "json", ok, bytes, fileName, message } });
  if (!ok) return;
  const attempts = await db.attempt.count({ where: { userId: user.id } });
  const fresh = await db.user.findUnique({ where: { id: user.id }, select: { settings: true } });
  await db.user.update({ where: { id: user.id }, data: { settings: { ...((fresh?.settings ?? {}) as object), lastJsonBackupAt: new Date().toISOString(), lastJsonBackupAttempts: attempts } } });
}

/** Is the last backup too old (days) or too far behind (attempts since)? Any successful backup counts: the Drive
 *  database dump (it holds all progress) or the JSON backup, uploaded or downloaded. */
export async function backupStaleness(user: { id: string }, s: { lastJsonBackupAt?: string; backup: { staleDays: number; staleAttempts: number } }) {
  const run = await db.backupRun.findFirst({ where: { userId: user.id, ok: true }, orderBy: { createdAt: "desc" }, select: { createdAt: true } });
  const json = s.lastJsonBackupAt ? new Date(s.lastJsonBackupAt) : null;
  const last = run && (!json || run.createdAt > json) ? run.createdAt : json;
  const [attempts, since] = await Promise.all([
    db.attempt.count({ where: { userId: user.id } }),
    db.attempt.count({ where: { userId: user.id, ...(last ? { createdAt: { gt: last } } : {}) } }),
  ]);
  const days = last ? Math.floor((Date.now() - last.getTime()) / 864e5) : null;
  const stale = attempts > 0 && (!last || (days ?? 0) >= s.backup.staleDays || since >= s.backup.staleAttempts);
  return { stale, last, days, since, attempts };
}

import "server-only";
import { ErrorCategory, SubjectCode } from "@prisma/client";
import { settingsOf } from "./auth";
import { db } from "./db";
import { balanceDue, EMPTY_STATE, schedule, SrsState } from "./srs";

export type AttemptInput = {
  questionId: string;
  sessionId?: string | null;
  selectedKey: string | null;
  timeMs: number;
  confidence: 1 | 2 | 3;
  guessed: boolean;
  hintUsed: boolean;
  mode?: string;
  mockAttemptId?: string | null;
};

export function dayKey(d = new Date()) {
  // calendar day in IST (exam prep is India-based); stored as a DATE
  const ist = new Date(d.getTime() + 5.5 * 3600e3);
  return new Date(ist.toISOString().slice(0, 10));
}

/** Records one attempt (never overwrites earlier ones) and updates the learning state. */
export async function recordAttempt(user: { id: string; settings: unknown }, input: AttemptInput) {
  const s = settingsOf(user);
  const q = await db.question.findUniqueOrThrow({
    where: { id: input.questionId },
    select: { id: true, correctKey: true, subject: { select: { code: true } }, patterns: { select: { patternId: true } } },
  });
  const now = new Date();
  const correct = input.selectedKey == null ? null : q.correctKey == null ? null : input.selectedKey === q.correctKey;
  const targetMs = (s.targetSeconds[q.subject.code as SubjectCode] ?? 45) * 1000;
  const timeMs = Math.max(0, Math.min(input.timeMs, 60 * 60 * 1000));

  // related-pattern accuracy (last 60 days) nudges the interval
  let patternAccuracy: number | null = null;
  if (q.patterns.length) {
    const agg = await db.attempt.groupBy({
      by: ["isCorrect"],
      where: {
        userId: user.id,
        createdAt: { gte: new Date(now.getTime() - 60 * 864e5) },
        question: { patterns: { some: { patternId: { in: q.patterns.map((p) => p.patternId) } } } },
      },
      _count: true,
    });
    const tot = agg.reduce((a, r) => a + r._count, 0);
    if (tot >= 5) patternAccuracy = (agg.find((r) => r.isCorrect)?._count ?? 0) / tot;
  }

  return db.$transaction(async (tx) => {
    const prev = await tx.questionState.findUnique({ where: { userId_questionId: { userId: user.id, questionId: q.id } } });
    const attemptNo = (await tx.attempt.count({ where: { userId: user.id, questionId: q.id } })) + 1;

    // Answer key unknown/disputed: keep the attempt, but do not grade or reschedule on a guess of ours.
    if (q.correctKey == null && input.selectedKey != null) {
      const attempt = await tx.attempt.create({
        data: {
          userId: user.id, questionId: q.id, sessionId: input.sessionId ?? null, mockAttemptId: input.mockAttemptId ?? null,
          selectedKey: input.selectedKey, isCorrect: null, timeMs, confidence: input.confidence, guessed: input.guessed,
          hintUsed: input.hintUsed, attemptNo, mode: input.mode ?? "practice",
        },
      });
      await tx.questionState.upsert({
        where: { userId_questionId: { userId: user.id, questionId: q.id } },
        create: { userId: user.id, questionId: q.id, attempts: 1, lastAttemptAt: now, avgTimeMs: timeMs },
        update: { attempts: { increment: 1 }, lastAttemptAt: now },
      });
      await tx.studyLog.create({
        data: { userId: user.id, day: dayKey(now), subject: q.subject.code, minutes: timeMs / 60000, source: input.mode ?? "practice" },
      });
      return { attempt, outcome: null, correct: null, correctKey: null };
    }
    const base: SrsState = prev
      ? {
          attempts: prev.attempts, correct: prev.correct, wrong: prev.wrong, guessedCount: prev.guessedCount,
          streak: prev.streak, lapses: prev.lapses, stage: prev.stage, ease: prev.ease, intervalDays: prev.intervalDays,
          dueAt: prev.dueAt, lastAttemptAt: prev.lastAttemptAt, avgTimeMs: prev.avgTimeMs, bestTimeMs: prev.bestTimeMs,
        }
      : EMPTY_STATE;

    const out = schedule(
      base,
      { correct, timeMs, targetMs, confidence: input.confidence, guessed: input.guessed, hintUsed: input.hintUsed },
      now,
      { ladder: s.intervals, patternAccuracy },
    );

    // balance the review load across days
    let dueAt = out.dueAt!;
    if (out.intervalDays >= 3) {
      const from = new Date(dueAt.getTime() - Math.ceil(out.intervalDays * 0.1 + 1) * 864e5);
      const to = new Date(dueAt.getTime() + Math.ceil(out.intervalDays * 0.1 + 1) * 864e5);
      const rows = await tx.$queryRaw<{ d: Date; n: bigint }[]>`
        SELECT date_trunc('day', "dueAt") d, count(*) n FROM "QuestionState"
        WHERE "userId"=${user.id} AND "dueAt" BETWEEN ${from} AND ${to} GROUP BY 1`;
      const load = new Map(rows.map((r) => [new Date(r.d).toISOString().slice(0, 10), Number(r.n)]));
      dueAt = balanceDue(dueAt, out.intervalDays, load, s.dailyRevisionCap);
    }

    const attempt = await tx.attempt.create({
      data: {
        userId: user.id, questionId: q.id, sessionId: input.sessionId ?? null, mockAttemptId: input.mockAttemptId ?? null,
        selectedKey: input.selectedKey, isCorrect: correct, timeMs, confidence: input.confidence, guessed: input.guessed,
        hintUsed: input.hintUsed, attemptNo, mode: input.mode ?? "practice", grade: out.grade,
      },
    });
    const data = {
      attempts: out.attempts, correct: out.correct, wrong: out.wrong, guessedCount: out.guessedCount, streak: out.streak,
      lapses: out.lapses, stage: out.stage, ease: out.ease, intervalDays: out.intervalDays, dueAt,
      lastAttemptAt: now, lastCorrect: out.lastCorrect, avgTimeMs: out.avgTimeMs, bestTimeMs: out.bestTimeMs,
      color: out.color, mastered: out.mastered, needsSpeed: out.needsSpeed, manualDue: false,
    };
    await tx.questionState.upsert({
      where: { userId_questionId: { userId: user.id, questionId: q.id } },
      create: { userId: user.id, questionId: q.id, ...data },
      update: data,
    });
    await tx.studyLog.create({
      data: { userId: user.id, day: dayKey(now), subject: q.subject.code, minutes: timeMs / 60000, source: input.mode ?? "practice" },
    });
    // guessing is itself an error category worth tracking
    if (input.guessed && correct) {
      await tx.errorEntry.create({
        data: { userId: user.id, questionId: q.id, attemptId: attempt.id, category: ErrorCategory.GUESSING, note: "Correct, but guessed" },
      });
    }
    return { attempt, outcome: { ...out, dueAt }, correct, correctKey: q.correctKey };
  });
}

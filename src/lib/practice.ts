import "server-only";
import { ErrorCategory } from "@prisma/client";
import { settingsOf, targetSec } from "./auth";
import { db } from "./db";
import { classifyEvent, ErrState, nextErrorState } from "./errors";
import { studyDate } from "./questions";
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
  mockTitle?: string | null;
};

/** The study day (IST, starting at the user's "new day" hour) as a DATE value. */
export function dayKey(d = new Date()) {
  return new Date(studyDate(d));
}

/** Records one attempt (never overwrites earlier ones), updates the learning state and the Error Notebook. */
export async function recordAttempt(user: { id: string; settings: unknown }, input: AttemptInput) {
  const s = settingsOf(user);
  const q = await db.question.findUniqueOrThrow({
    where: { id: input.questionId },
    select: { id: true, correctKey: true, examTier: true, subject: { select: { code: true } } },
  });
  const now = new Date();
  const correct = input.selectedKey == null ? null : q.correctKey == null ? null : input.selectedKey === q.correctKey;
  const targetMs = targetSec(s, q.subject.code, q.examTier) * 1000;
  const timeMs = Math.max(0, Math.min(input.timeMs, 60 * 60 * 1000));
  const mode = input.mode ?? "practice";

  return db.$transaction(async (tx) => {
    const prev = await tx.questionState.findUnique({ where: { userId_questionId: { userId: user.id, questionId: q.id } } });
    const attemptNo = (await tx.attempt.count({ where: { userId: user.id, questionId: q.id } })) + 1;
    const log = () => tx.studyLog.create({ data: { userId: user.id, day: dayKey(now), subject: q.subject.code, minutes: timeMs / 60000, source: mode } });

    // Answer key unknown/disputed: keep the attempt, but do not grade or reschedule on a guess of ours.
    if (q.correctKey == null && input.selectedKey != null) {
      const attempt = await tx.attempt.create({
        data: {
          userId: user.id, questionId: q.id, sessionId: input.sessionId ?? null, mockAttemptId: input.mockAttemptId ?? null,
          selectedKey: input.selectedKey, isCorrect: null, timeMs, confidence: input.confidence, guessed: input.guessed,
          hintUsed: input.hintUsed, attemptNo, mode,
        },
      });
      await tx.questionState.upsert({
        where: { userId_questionId: { userId: user.id, questionId: q.id } },
        create: { userId: user.id, questionId: q.id, attempts: 1, lastAttemptAt: now, avgTimeMs: timeMs },
        update: { attempts: { increment: 1 }, lastAttemptAt: now },
      });
      await log();
      return { attempt, outcome: null, correct: null, correctKey: null, error: null, targetMs };
    }
    const base: SrsState = prev
      ? {
          attempts: prev.attempts, correct: prev.correct, wrong: prev.wrong, guessedCount: prev.guessedCount,
          streak: prev.streak, lapses: prev.lapses, stage: prev.stage, ease: prev.ease, intervalDays: prev.intervalDays,
          dueAt: prev.dueAt, lastAttemptAt: prev.lastAttemptAt, avgTimeMs: prev.avgTimeMs, bestTimeMs: prev.bestTimeMs,
        }
      : EMPTY_STATE;

    const signal = { correct, timeMs, targetMs, confidence: input.confidence, guessed: input.guessed, hintUsed: input.hintUsed };
    const out = schedule(base, signal, now, { ladder: s.intervals });

    // balance the review load across days (gaps of 7+ days only)
    let dueAt = out.dueAt!;
    if (out.intervalDays >= 7) {
      const pad = Math.ceil(out.intervalDays * 0.1 + 1) * 864e5;
      const rows = await tx.$queryRaw<{ d: string; n: bigint }[]>`
        SELECT to_char(("dueAt" AT TIME ZONE 'UTC')::date, 'YYYY-MM-DD') d, count(*) n FROM "QuestionState"
        WHERE "userId"=${user.id} AND "dueAt" BETWEEN ${new Date(dueAt.getTime() - pad)} AND ${new Date(dueAt.getTime() + pad)} GROUP BY 1`;
      const load = new Map(rows.map((r) => [r.d, Number(r.n)])); // UTC day keys, as balanceDue uses
      dueAt = balanceDue(dueAt, out.intervalDays, load, s.dailyRevisionCap);
    }

    const attempt = await tx.attempt.create({
      data: {
        userId: user.id, questionId: q.id, sessionId: input.sessionId ?? null, mockAttemptId: input.mockAttemptId ?? null,
        selectedKey: input.selectedKey, isCorrect: correct, timeMs, confidence: input.confidence, guessed: input.guessed,
        hintUsed: input.hintUsed, attemptNo, mode, grade: out.grade,
      },
    });
    const inTime = !!correct && timeMs <= targetMs;
    const longMethod = !!prev?.longMethod && !inTime; // stays in the speed queue until solved within the target
    const data = {
      attempts: out.attempts, correct: out.correct, wrong: out.wrong, guessedCount: out.guessedCount, streak: out.streak,
      lapses: out.lapses, stage: out.stage, ease: out.ease, intervalDays: out.intervalDays, dueAt,
      lastAttemptAt: now, lastCorrect: out.lastCorrect, avgTimeMs: out.avgTimeMs, bestTimeMs: out.bestTimeMs,
      color: out.color, mastered: out.mastered || !!prev?.retiredAt, needsSpeed: out.needsSpeed || longMethod, longMethod,
      manualDue: false, wrongStreak: correct ? 0 : (prev?.wrongStreak ?? 0) + 1,
    };
    await tx.questionState.upsert({
      where: { userId_questionId: { userId: user.id, questionId: q.id } },
      create: { userId: user.id, questionId: q.id, ...data },
      update: data,
    });
    await log();

    // Error Notebook: auto-capture every miss, lucky guess and ego-trap; resolve only on proof.
    const ev = classifyEvent({ ...signal, correct: correct ?? false });
    const existing = await tx.errorEntry.findUnique({ where: { userId_questionId: { userId: user.id, questionId: q.id } } });
    const prevErr: ErrState | null = existing
      ? { severity: existing.severity as ErrState["severity"], wrongCount: existing.wrongCount, cleanStreak: existing.cleanStreak, resolved: existing.resolved, relapsed: existing.relapsed }
      : null;
    const next = nextErrorState(prevErr, ev, input.confidence === 3);
    let error: { id: string; severity: string; resolved: boolean; relapsed: boolean } | null = null;
    if (next) {
      const common = {
        severity: next.severity, wrongCount: next.wrongCount, cleanStreak: next.cleanStreak, resolved: next.resolved, relapsed: next.relapsed,
        resolvedAt: next.resolved ? existing?.resolvedAt ?? now : null,
        ...(ev === "wrong" ? { lastWrongKey: input.selectedKey, origin: mode, mockAttemptId: input.mockAttemptId ?? null, mockTitle: input.mockTitle ?? null, attemptId: attempt.id } : {}),
      };
      const category: ErrorCategory = ev === "guess" ? "GUESSING" : ev === "slow" ? "TIME_MANAGEMENT" : "UNTAGGED";
      const e = existing
        ? await tx.errorEntry.update({ where: { id: existing.id }, data: common })
        : await tx.errorEntry.create({
            data: {
              userId: user.id, questionId: q.id, category, origin: mode, mockAttemptId: input.mockAttemptId ?? null, mockTitle: input.mockTitle ?? null,
              attemptId: attempt.id, lastWrongKey: ev === "wrong" ? input.selectedKey : null,
              note: ev === "guess" ? "Correct, but guessed" : ev === "slow" ? `Correct, but took ${Math.round(timeMs / 1000)}s (target ${targetMs / 1000}s)` : "",
              severity: next.severity, wrongCount: next.wrongCount, cleanStreak: next.cleanStreak, resolved: next.resolved, relapsed: next.relapsed,
            },
          });
      error = { id: e.id, severity: e.severity, resolved: e.resolved, relapsed: e.relapsed };
    }
    return { attempt, outcome: { ...out, dueAt }, correct, correctKey: q.correctKey, error, targetMs };
  });
}

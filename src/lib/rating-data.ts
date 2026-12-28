import "server-only";
import { cache } from "react";
import { db } from "./db";
import { studyDate } from "./questions";
import { MARKS, rate, type Rating, type Shares } from "./rating";

const FULL_MOCK = 80; // questions; shorter tests are sectional or custom and do not count
// Every page shows the rating, so it is kept in memory and recomputed only when an answer or a mock is added or removed.
const memo = new Map<string, { stamp: string; value: Rating }>();
let bank: { at: number; shares: Shares } | null = null;

/** Each chapter's share of the subject's past-paper questions (refreshed hourly). */
async function chapterShares() {
  if (bank && Date.now() - bank.at < 36e5) return bank.shares;
  const rows = await db.$queryRaw<{ s: string; c: string; n: number }[]>`
    SELECT s.code::text s, q."chapterId" c, count(*)::int n FROM "Question" q JOIN "Subject" s ON s.id = q."subjectId"
    WHERE q."chapterId" IS NOT NULL AND q."duplicateOfId" IS NULL GROUP BY 1, 2`;
  const shares: Shares = {};
  for (const code of Object.keys(MARKS)) {
    const mine = rows.filter((r) => r.s === code), total = mine.reduce((a, r) => a + r.n, 0);
    shares[code] = Object.fromEntries(mine.map((r) => [r.c, r.n / total]));
  }
  bank = { at: Date.now(), shares };
  return shares;
}

export const userRating = cache(async (userId: string): Promise<Rating> => {
  const mockWhere = { userId, submittedAt: { not: null }, retakeOf: null, kind: { in: ["tier1", "tier2", "paper"] } };
  const [n, m] = await Promise.all([
    db.attempt.aggregate({ where: { userId }, _count: true, _max: { createdAt: true } }),
    db.mockAttempt.aggregate({ where: mockWhere, _count: true, _max: { submittedAt: true } }),
  ]);
  const stamp = [n._count, n._max.createdAt?.getTime(), m._count, m._max.submittedAt?.getTime()].join("|");
  const hit = memo.get(userId);
  if (hit?.stamp === stamp) return hit.value;
  const [attempts, mocks, shares] = await Promise.all([
    db.attempt.findMany({
      where: { userId }, orderBy: { createdAt: "asc" },
      select: { questionId: true, isCorrect: true, selectedKey: true, timeMs: true, guessed: true, hintUsed: true, createdAt: true, question: { select: { examTier: true, chapterId: true, subject: { select: { code: true } } } } },
    }),
    db.mockAttempt.findMany({ where: mockWhere, orderBy: { submittedAt: "asc" }, select: { score: true, maxScore: true, submittedAt: true, questionIds: true } }),
    chapterShares(),
  ]);
  const value = rate(
    attempts.map((a) => ({
      q: a.questionId, subject: a.question.subject.code, chapter: a.question.chapterId ?? "", tier: a.question.examTier, correct: a.isCorrect, answered: a.selectedKey != null,
      sec: a.timeMs / 1000, guessed: a.guessed, hint: a.hintUsed, day: studyDate(a.createdAt),
    })),
    mocks.filter((x) => x.maxScore && x.questionIds.length >= FULL_MOCK).map((x) => ({ pct: (x.score ?? 0) / x.maxScore!, day: studyDate(x.submittedAt!) })),
    shares,
  );
  memo.set(userId, { stamp, value });
  return value;
});

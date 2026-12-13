import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "./db";
import { endOfToday, startOfToday } from "./questions";

const n = (v: unknown) => Number(v ?? 0);

export async function bankStats() {
  const rows = await db.$queryRaw<
    { code: string; name: string; total: bigint; uniq: bigint; answered: bigint; ans_confirmed: bigint; solved: bigint; review: bigint; unresolved: bigint }[]
  >`
    SELECT s.code, s.name,
      count(q.id) total,
      count(q.id) FILTER (WHERE q."duplicateOfId" IS NULL) uniq,
      count(q.id) FILTER (WHERE q."correctKey" IS NOT NULL) answered,
      count(q.id) FILTER (WHERE q."answerStatus" IN ('VERIFIED','VERIFIED_PDF')) ans_confirmed,
      count(q.id) FILTER (WHERE q.solution IS NOT NULL) solved,
      count(q.id) FILTER (WHERE q."textStatus"='NEEDS_REVIEW' OR q."optionsStatus"='NEEDS_REVIEW' OR q."answerStatus"='NEEDS_REVIEW' OR q."solutionStatus"='NEEDS_REVIEW') review,
      count(q.id) FILTER (WHERE q."answerStatus"='UNRESOLVED' OR q."textStatus"='UNRESOLVED') unresolved
    FROM "Subject" s LEFT JOIN "Question" q ON q."subjectId"=s.id
    GROUP BY s.code, s.name, s."order" ORDER BY s."order"`;
  const patterns = await db.pattern.count();
  const subjects = rows.map((r) => ({
    code: r.code, name: r.name, total: n(r.total), unique: n(r.uniq), answered: n(r.answered),
    answerConfirmed: n(r.ans_confirmed), solved: n(r.solved), review: n(r.review), unresolved: n(r.unresolved),
  }));
  const sum = (k: keyof (typeof subjects)[number]) => subjects.reduce((a, s) => a + (s[k] as number), 0);
  return {
    subjects, patterns,
    total: sum("total"), unique: sum("unique"), answered: sum("answered"), answerConfirmed: sum("answerConfirmed"),
    solved: sum("solved"), review: sum("review"), unresolved: sum("unresolved"),
  };
}

export async function userProgress(userId: string) {
  const [bySubject] = await Promise.all([
    db.$queryRaw<
      { code: string; name: string; uniq: bigint; attempted: bigint; mastered: bigint; green: bigint; yellow: bigint; red: bigint; att: bigint; cor: bigint; avg_ms: number | null }[]
    >`
      SELECT s.code, s.name,
        (SELECT count(*) FROM "Question" q WHERE q."subjectId"=s.id AND q."duplicateOfId" IS NULL) uniq,
        count(qs."questionId") FILTER (WHERE qs.attempts>0) attempted,
        count(qs."questionId") FILTER (WHERE qs.mastered) mastered,
        count(qs."questionId") FILTER (WHERE qs.color='green') green,
        count(qs."questionId") FILTER (WHERE qs.color='yellow') yellow,
        count(qs."questionId") FILTER (WHERE qs.color='red') red,
        (SELECT count(*) FROM "Attempt" a JOIN "Question" q ON q.id=a."questionId" WHERE a."userId"=${userId} AND q."subjectId"=s.id AND a."isCorrect" IS NOT NULL) att,
        (SELECT count(*) FROM "Attempt" a JOIN "Question" q ON q.id=a."questionId" WHERE a."userId"=${userId} AND q."subjectId"=s.id AND a."isCorrect") cor,
        (SELECT avg(a."timeMs") FROM "Attempt" a JOIN "Question" q ON q.id=a."questionId" WHERE a."userId"=${userId} AND q."subjectId"=s.id AND a."isCorrect" IS NOT NULL) avg_ms
      FROM "Subject" s
      LEFT JOIN "Question" q2 ON q2."subjectId"=s.id
      LEFT JOIN "QuestionState" qs ON qs."questionId"=q2.id AND qs."userId"=${userId}
      GROUP BY s.id, s.code, s.name, s."order" ORDER BY s."order"`,
  ]);
  const subjects = bySubject.map((r) => ({
    code: r.code, name: r.name, unique: n(r.uniq), attempted: n(r.attempted), mastered: n(r.mastered),
    green: n(r.green), yellow: n(r.yellow), red: n(r.red), attempts: n(r.att), correct: n(r.cor),
    accuracy: n(r.att) ? n(r.cor) / n(r.att) : null, avgSec: r.avg_ms ? Number(r.avg_ms) / 1000 : null,
  }));
  const dueToday = await db.questionState.count({ where: { userId, suspended: false, dueAt: { lte: endOfToday() } } });
  const overdue = await db.questionState.count({ where: { userId, suspended: false, dueAt: { lt: startOfToday() } } });
  const cardsDue = await db.flashcard.count({ where: { userId, dueAt: { lte: endOfToday() } } });
  const theoryDue = await db.theoryState.count({ where: { userId, dueAt: { lte: endOfToday() } } });
  return { subjects, dueToday, overdue, cardsDue, theoryDue };
}

export async function studyTime(userId: string) {
  const rows = await db.$queryRaw<{ day: Date; minutes: number }[]>`
    SELECT day, sum(minutes)::float minutes FROM "StudyLog" WHERE "userId"=${userId} AND day > now() - interval '120 days'
    GROUP BY day ORDER BY day DESC`;
  const map = new Map(rows.map((r) => [new Date(r.day).toISOString().slice(0, 10), r.minutes]));
  const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
  let streak = 0;
  for (let i = 0; i < 400; i++) {
    const d = new Date(new Date(today).getTime() - i * 864e5).toISOString().slice(0, 10);
    if ((map.get(d) ?? 0) >= 5) streak++;
    else if (i > 0) break; // today may still be in progress
  }
  const week = [...Array(7)].map((_, i) => {
    const d = new Date(new Date(today).getTime() - (6 - i) * 864e5).toISOString().slice(0, 10);
    return { day: d, minutes: Math.round(map.get(d) ?? 0) };
  });
  return { todayMin: Math.round(map.get(today) ?? 0), weekMin: week.reduce((a, w) => a + w.minutes, 0), streak, week };
}

export async function recentMistakes(userId: string, take = 6) {
  return db.attempt.findMany({
    where: { userId, isCorrect: false },
    orderBy: { createdAt: "desc" },
    take,
    select: { id: true, createdAt: true, question: { select: { id: true, code: true, text: true, subject: { select: { code: true } } } } },
  });
}

export async function chapterStats(userId: string, subject?: string) {
  const subj = subject ? Prisma.sql`AND s.code::text=${subject}` : Prisma.empty;
  const rows = await db.$queryRaw<
    { id: string; name: string; code: string; total: bigint; attempted: bigint; mastered: bigint; att: bigint; cor: bigint; avg_ms: number | null; last: Date | null }[]
  >`
    SELECT c.id, c.name, s.code,
      count(DISTINCT q.id) FILTER (WHERE q."duplicateOfId" IS NULL) total,
      count(DISTINCT qs."questionId") FILTER (WHERE qs.attempts>0) attempted,
      count(DISTINCT qs."questionId") FILTER (WHERE qs.mastered) mastered,
      (SELECT count(*) FROM "Attempt" a JOIN "Question" q3 ON q3.id=a."questionId" WHERE a."userId"=${userId} AND q3."chapterId"=c.id AND a."isCorrect" IS NOT NULL) att,
      (SELECT count(*) FROM "Attempt" a JOIN "Question" q3 ON q3.id=a."questionId" WHERE a."userId"=${userId} AND q3."chapterId"=c.id AND a."isCorrect") cor,
      (SELECT avg(a."timeMs") FROM "Attempt" a JOIN "Question" q3 ON q3.id=a."questionId" WHERE a."userId"=${userId} AND q3."chapterId"=c.id) avg_ms,
      max(qs."lastAttemptAt") last
    FROM "Chapter" c JOIN "Subject" s ON s.id=c."subjectId"
    LEFT JOIN "Question" q ON q."chapterId"=c.id
    LEFT JOIN "QuestionState" qs ON qs."questionId"=q.id AND qs."userId"=${userId}
    WHERE true ${subj}
    GROUP BY c.id, c.name, s.code, s."order", c."order" ORDER BY s."order", c."order"`;
  return rows.map((r) => ({
    id: r.id, name: r.name, subject: r.code, total: n(r.total), attempted: n(r.attempted), mastered: n(r.mastered),
    attempts: n(r.att), correct: n(r.cor), accuracy: n(r.att) ? n(r.cor) / n(r.att) : null,
    avgSec: r.avg_ms ? Number(r.avg_ms) / 1000 : null, last: r.last,
  }));
}

export type PatternRow = Awaited<ReturnType<typeof patternStats>>[number];

export async function patternStats(userId: string, subject?: string, chapterId?: string) {
  const f1 = subject ? Prisma.sql`AND s.code::text=${subject}` : Prisma.empty;
  const f2 = chapterId ? Prisma.sql`AND p."chapterId"=${chapterId}` : Prisma.empty;
  const rows = await db.$queryRaw<
    { id: string; slug: string; name: string; code: string; chapter: string | null; parent: string | null; total: bigint; attempted: bigint; green: bigint; mastered: bigint; att: bigint; cor: bigint; due: bigint; theory: bigint }[]
  >`
    SELECT p.id, p.slug, p.name, s.code, c.name chapter, p."parentId" parent,
      count(DISTINCT qp."questionId") total,
      count(DISTINCT qs."questionId") FILTER (WHERE qs.attempts>0) attempted,
      count(DISTINCT qs."questionId") FILTER (WHERE qs.color='green') green,
      count(DISTINCT qs."questionId") FILTER (WHERE qs.mastered) mastered,
      (SELECT count(*) FROM "Attempt" a JOIN "QuestionPattern" x ON x."questionId"=a."questionId" WHERE x."patternId"=p.id AND a."userId"=${userId} AND a."isCorrect" IS NOT NULL) att,
      (SELECT count(*) FROM "Attempt" a JOIN "QuestionPattern" x ON x."questionId"=a."questionId" WHERE x."patternId"=p.id AND a."userId"=${userId} AND a."isCorrect") cor,
      count(DISTINCT qs."questionId") FILTER (WHERE qs."dueAt" <= now()) due,
      (SELECT count(*) FROM "PatternTheory" pt WHERE pt."patternId"=p.id) theory
    FROM "Pattern" p JOIN "Subject" s ON s.id=p."subjectId" LEFT JOIN "Chapter" c ON c.id=p."chapterId"
    LEFT JOIN "QuestionPattern" qp ON qp."patternId"=p.id
    LEFT JOIN "QuestionState" qs ON qs."questionId"=qp."questionId" AND qs."userId"=${userId}
    WHERE true ${f1} ${f2}
    GROUP BY p.id, p.slug, p.name, s.code, c.name, p."parentId" ORDER BY s.code, c.name NULLS LAST, total DESC`;
  return rows.map((r) => {
    const total = n(r.total), attempted = n(r.attempted), att = n(r.att), cor = n(r.cor);
    const accuracy = att ? cor / att : null;
    const coverage = total ? attempted / total : 0;
    const greenShare = total ? n(r.green) / total : 0;
    const level = masteryLevel(coverage, accuracy, greenShare, att);
    return {
      id: r.id, slug: r.slug, name: r.name, subject: r.code, chapter: r.chapter, parentId: r.parent, total, attempted,
      green: n(r.green), mastered: n(r.mastered), attempts: att, accuracy, coverage, due: n(r.due), theory: n(r.theory), level,
    };
  });
}

/** Pattern mastery is about understanding the pattern; it never marks questions as completed. */
export function masteryLevel(coverage: number, accuracy: number | null, greenShare: number, attempts: number) {
  if (attempts === 0) return { label: "Not started", score: 0, tone: "muted" as const };
  const acc = accuracy ?? 0;
  const score = Math.round(100 * (0.45 * acc + 0.35 * greenShare + 0.2 * Math.min(1, coverage * 1.5)));
  if (attempts >= 8 && acc >= 0.85 && greenShare >= 0.6) return { label: "Mastered", score, tone: "green" as const };
  if (acc >= 0.75 && attempts >= 5) return { label: "Strong", score, tone: "green" as const };
  if (acc >= 0.55) return { label: "Developing", score, tone: "yellow" as const };
  return { label: "Weak", score, tone: "red" as const };
}

export async function dailyTrend(userId: string, days = 42) {
  const rows = await db.$queryRaw<{ day: Date; att: bigint; cor: bigint; avg_ms: number; rev: bigint; rev_cor: bigint }[]>`
    SELECT date_trunc('day', "createdAt" + interval '330 minutes') AS day, count(*) att,
      count(*) FILTER (WHERE "isCorrect") cor, avg("timeMs")::float avg_ms,
      count(*) FILTER (WHERE "attemptNo">1) rev, count(*) FILTER (WHERE "attemptNo">1 AND "isCorrect") rev_cor
    FROM "Attempt" WHERE "userId"=${userId} AND "isCorrect" IS NOT NULL AND "createdAt" > now() - (${days} || ' days')::interval
    GROUP BY 1 ORDER BY 1`;
  return rows.map((r) => ({
    day: new Date(r.day).toISOString().slice(5, 10), attempts: n(r.att), accuracy: n(r.att) ? Math.round((100 * n(r.cor)) / n(r.att)) : 0,
    avgSec: Math.round(r.avg_ms / 100) / 10, retention: n(r.rev) ? Math.round((100 * n(r.rev_cor)) / n(r.rev)) : null,
  }));
}

export async function errorBreakdown(userId: string) {
  const rows = await db.errorEntry.groupBy({ by: ["category"], where: { userId }, _count: true, orderBy: { _count: { category: "desc" } } });
  return rows.map((r) => ({ category: r.category, count: r._count }));
}

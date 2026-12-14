import "server-only";
import { Prisma } from "@prisma/client";
import type { settingsOf } from "./auth";
type UserSettings = ReturnType<typeof settingsOf>;
import { db } from "./db";
import type { MockResult } from "./mock";

const n = (v: unknown) => Number(v ?? 0);

/** Section sizes used for "what this accuracy is worth" projections. */
export const T1_SIZE: Record<string, number> = { MATH: 25, REASONING: 25, ENGLISH: 25, GA: 25 };
export const T2_SIZE: Record<string, number> = { MATH: 30, REASONING: 30, ENGLISH: 45, GA: 25, COMPUTER: 20 };

function targetCase(s: UserSettings) {
  const t = s.targetSecondsT2;
  return Prisma.sql`CASE s.code::text WHEN 'MATH' THEN ${t.MATH} WHEN 'REASONING' THEN ${t.REASONING} WHEN 'ENGLISH' THEN ${t.ENGLISH} WHEN 'GA' THEN ${t.GA} ELSE ${t.COMPUTER} END`;
}

/**
 * Per subject: accuracy, time on correct vs wrong answers, ego-trap time (answers slower than 2× target),
 * and net marks per question under Tier-I (+2/−0.5) and Tier-II (+3/−1) marking.
 * "If the exam were today" score = section size × net-per-question (assumes you attempt every question
 * at your practice accuracy; skipping more would reduce negative marks).
 */
export async function subjectTable(userId: string, s: UserSettings) {
  const rows = await db.$queryRaw<{ code: string; att: bigint; cor: bigint; wr: bigint; ms_c: number | null; ms_w: number | null; ego: bigint; ego_ms: number | null }[]>`
    SELECT s.code::text code, count(*) att, count(*) FILTER (WHERE a."isCorrect") cor, count(*) FILTER (WHERE NOT a."isCorrect") wr,
      avg(a."timeMs") FILTER (WHERE a."isCorrect")::float ms_c, avg(a."timeMs") FILTER (WHERE NOT a."isCorrect")::float ms_w,
      count(*) FILTER (WHERE a."timeMs" > 2000 * ${targetCase(s)}) ego,
      sum(a."timeMs" - 1000 * ${targetCase(s)}) FILTER (WHERE a."timeMs" > 2000 * ${targetCase(s)})::float ego_ms
    FROM "Attempt" a JOIN "Question" q ON q.id = a."questionId" JOIN "Subject" s ON s.id = q."subjectId"
    WHERE a."userId" = ${userId} AND a."isCorrect" IS NOT NULL GROUP BY 1`;
  return ["MATH", "REASONING", "ENGLISH", "GA", "COMPUTER"].map((code) => {
    const r = rows.find((x) => x.code === code);
    const att = n(r?.att), cor = n(r?.cor), wr = n(r?.wr);
    const t1 = att ? (2 * cor - 0.5 * wr) / att : null;
    const t2 = att ? (3 * cor - wr) / att : null;
    return {
      code, attempts: att, correct: cor, wrong: wr, accuracy: att ? cor / att : null,
      secCorrect: r?.ms_c ? r.ms_c / 1000 : null, secWrong: r?.ms_w ? r.ms_w / 1000 : null,
      target: s.targetSecondsT2[code as keyof typeof s.targetSecondsT2],
      ego: n(r?.ego), egoMin: r?.ego_ms ? Math.round(r.ego_ms / 60000) : 0,
      netT1: t1, netT2: t2,
      t1Score: t1 != null && T1_SIZE[code] ? Math.round(T1_SIZE[code] * t1 * 10) / 10 : null,
      t2Score: t2 != null ? Math.round(T2_SIZE[code] * t2 * 10) / 10 : null,
      t1Max: T1_SIZE[code] ? T1_SIZE[code] * 2 : null, t2Max: T2_SIZE[code] * 3,
    };
  });
}

/** Chapter table with data-integrity flags. */
export async function chapterIntegrity(userId: string) {
  const rows = await db.$queryRaw<{ id: string; name: string; code: string; total: bigint; verified: bigint; usable: bigint; attempted: bigint; mastered: bigint; att: bigint; cor: bigint; avg_ms: number | null }[]>`
    SELECT c.id, c.name, s.code::text code,
      count(DISTINCT q.id) FILTER (WHERE q."duplicateOfId" IS NULL) total,
      count(DISTINCT q.id) FILTER (WHERE q."duplicateOfId" IS NULL AND q."answerStatus" IN ('VERIFIED','VERIFIED_PDF')) verified,
      count(DISTINCT q.id) FILTER (WHERE q."duplicateOfId" IS NULL AND q."correctKey" IS NOT NULL AND q."textStatus" <> 'UNRESOLVED') usable,
      count(DISTINCT qs."questionId") FILTER (WHERE qs.attempts > 0) attempted,
      count(DISTINCT qs."questionId") FILTER (WHERE qs.mastered) mastered,
      (SELECT count(*) FROM "Attempt" a JOIN "Question" q3 ON q3.id = a."questionId" WHERE a."userId" = ${userId} AND q3."chapterId" = c.id AND a."isCorrect" IS NOT NULL) att,
      (SELECT count(*) FROM "Attempt" a JOIN "Question" q3 ON q3.id = a."questionId" WHERE a."userId" = ${userId} AND q3."chapterId" = c.id AND a."isCorrect") cor,
      (SELECT avg(a."timeMs")::float FROM "Attempt" a JOIN "Question" q3 ON q3.id = a."questionId" WHERE a."userId" = ${userId} AND q3."chapterId" = c.id AND a."isCorrect" IS NOT NULL) avg_ms
    FROM "Chapter" c JOIN "Subject" s ON s.id = c."subjectId"
    LEFT JOIN "Question" q ON q."chapterId" = c.id
    LEFT JOIN "QuestionState" qs ON qs."questionId" = q.id AND qs."userId" = ${userId}
    GROUP BY c.id, c.name, s.code, s."order", c."order" ORDER BY s."order", c."order"`;
  return rows.map((r) => {
    const total = n(r.total), attempted = n(r.attempted), mastered = n(r.mastered), att = n(r.att);
    const flags: string[] = [];
    if (attempted > total) flags.push("more attempted than unique PYQs (duplicates were practised)");
    if (mastered > attempted) flags.push("mastered exceeds attempted");
    if (att >= 10 && n(r.verified) === 0) flags.push("no answer key here is verified yet");
    if (total > 0 && n(r.usable) < total * 0.5) flags.push(`${total - n(r.usable)} of ${total} not usable (no key / unresolved)`);
    return { id: r.id, name: r.name, subject: r.code, total, verified: n(r.verified), usable: n(r.usable), attempted, mastered, attempts: att, accuracy: att ? n(r.cor) / att : null, avgSec: r.avg_ms ? r.avg_ms / 1000 : null, flags };
  });
}

/** Last 14 days vs the 14 days before. */
export async function periodCompare(userId: string) {
  const now = Date.now();
  const p = async (from: number, to: number) => {
    const [a, st, res, mocks] = await Promise.all([
      db.$queryRaw<{ att: bigint; cor: bigint; ms: number | null; first: bigint }[]>`
        SELECT count(*) att, count(*) FILTER (WHERE "isCorrect") cor, avg("timeMs")::float ms, count(*) FILTER (WHERE "attemptNo" = 1) first
        FROM "Attempt" WHERE "userId" = ${userId} AND "isCorrect" IS NOT NULL AND "createdAt" >= ${new Date(from)} AND "createdAt" < ${new Date(to)}`,
      db.studyLog.aggregate({ where: { userId, day: { gte: new Date(from), lt: new Date(to) } }, _sum: { minutes: true } }),
      db.errorEntry.count({ where: { userId, resolvedAt: { gte: new Date(from), lt: new Date(to) } } }),
      db.mockAttempt.findMany({ where: { userId, submittedAt: { gte: new Date(from), lt: new Date(to) } }, select: { score: true, maxScore: true } }),
    ]);
    const r = a[0];
    return {
      attempts: n(r?.att), accuracy: n(r?.att) ? n(r?.cor) / n(r?.att) : null, avgSec: r?.ms ? r.ms / 1000 : null, newPyqs: n(r?.first),
      hours: (st._sum.minutes ?? 0) / 60, resolved: res, mocks: mocks.length,
      mockPct: mocks.length ? mocks.reduce((x, m) => x + (m.score ?? 0) / (m.maxScore || 1), 0) / mocks.length : null,
    };
  };
  const [cur, prev] = await Promise.all([p(now - 14 * 864e5, now + 864e5), p(now - 28 * 864e5, now - 14 * 864e5)]);
  return { cur, prev };
}

/** Mock analytics across all submitted mocks: per kind, per section (incl. Computer) and DEST. */
export async function mockAnalytics(userId: string) {
  const [mocks, typing] = await Promise.all([
    db.mockAttempt.findMany({ where: { userId, submittedAt: { not: null } }, orderBy: { startedAt: "asc" }, select: { id: true, kind: true, title: true, score: true, maxScore: true, startedAt: true, result: true } }),
    db.typingResult.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, select: { seconds: true, keystrokes: true, accuracy: true, createdAt: true } }),
  ]);
  const byKind = new Map<string, { n: number; pct: number; best: number }>();
  const sections = new Map<string, { name: string; c: number; w: number; u: number; score: number; max: number; neg: number; sec: number }>();
  let ego = 0, egoSec = 0, neg = 0;
  for (const m of mocks) {
    const k = m.kind ?? "custom";
    const pct = m.maxScore ? (m.score ?? 0) / m.maxScore : 0;
    const e = byKind.get(k) ?? { n: 0, pct: 0, best: 0 };
    e.n++; e.pct += pct; e.best = Math.max(e.best, pct); byKind.set(k, e);
    const r = m.result as MockResult | null;
    if (!r?.sections) continue;
    ego += r.egoCount ?? 0; egoSec += r.egoSec ?? 0; neg += r.negativeLoss ?? 0;
    for (const sct of r.sections) {
      const key = sct.subject || sct.name;
      const x = sections.get(key) ?? { name: sct.name, c: 0, w: 0, u: 0, score: 0, max: 0, neg: 0, sec: 0 };
      x.c += sct.correct; x.w += sct.wrong; x.u += sct.unattempted; x.score += sct.score; x.max += sct.max; x.neg += sct.negLoss ?? 0; x.sec += sct.timeSec;
      sections.set(key, x);
    }
  }
  const dest = typing.length ? {
    tests: typing.length,
    avgKeys15: Math.round(typing.reduce((a, t) => a + (t.keystrokes / Math.max(1, t.seconds)) * 900, 0) / typing.length),
    bestKeys15: Math.round(Math.max(...typing.map((t) => (t.keystrokes / Math.max(1, t.seconds)) * 900))),
    accuracy: typing.reduce((a, t) => a + t.accuracy, 0) / typing.length,
  } : null;
  return {
    count: mocks.length,
    trend: mocks.map((m) => ({ day: m.startedAt.toISOString().slice(5, 10), pct: m.maxScore ? Math.round((100 * (m.score ?? 0)) / m.maxScore) : 0 })),
    byKind: [...byKind.entries()].map(([kind, v]) => ({ kind, n: v.n, avg: v.pct / v.n, best: v.best })),
    sections: [...sections.entries()].map(([key, v]) => ({ key, ...v, accuracy: v.c + v.w ? v.c / (v.c + v.w) : null, attemptRate: v.c + v.w + v.u ? (v.c + v.w) / (v.c + v.w + v.u) : null })),
    ego, egoMin: Math.round(egoSec / 60), negativeLoss: neg, dest,
  };
}

export async function errorDrill(userId: string) {
  const rows = await db.errorEntry.groupBy({ by: ["category", "resolved"], where: { userId }, _count: true });
  const map = new Map<string, { open: number; resolved: number }>();
  for (const r of rows) {
    const e = map.get(r.category) ?? { open: 0, resolved: 0 };
    if (r.resolved) e.resolved += r._count; else e.open += r._count;
    map.set(r.category, e);
  }
  return [...map.entries()].map(([category, v]) => ({ category, ...v, total: v.open + v.resolved })).sort((a, b) => b.open - a.open || b.total - a.total);
}

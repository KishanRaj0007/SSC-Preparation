import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "./db";
import { endOfToday, startOfToday, studyDate } from "./questions";
import { textOk } from "./text-status";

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

export async function userProgress(userId: string, skipUnverified = false) {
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
  const live = { userId, suspended: false, retiredAt: null, question: { AND: textOk(skipUnverified), textStatus: { not: "UNRESOLVED" as const }, correctKey: { not: null } } };
  const dueToday = await db.questionState.count({ where: { ...live, dueAt: { lte: endOfToday() } } });
  const overdue = await db.questionState.count({ where: { ...live, dueAt: { lt: startOfToday() } } });
  const cardsDue = await db.flashcard.count({ where: { userId, dueAt: { lte: endOfToday() } } });
  const theoryDue = await db.theoryState.count({ where: { userId, dueAt: { lte: endOfToday() } } });
  return { subjects, dueToday, overdue, cardsDue, theoryDue };
}

/**
 * Study time and streak. A day counts when it has at least `streakMinutes` of study. Days you mark in the
 * Planner as revision-only or mock-only count with any activity at all, and rest days are skipped without
 * breaking the streak.
 */
export async function studyTime(userId: string, opts: { streakMinutes?: number; dayTypes?: Record<string, string> } = {}) {
  const min = opts.streakMinutes ?? 5;
  const types = opts.dayTypes ?? {};
  const rows = await db.$queryRaw<{ day: Date; minutes: number }[]>`
    SELECT day, sum(minutes)::float minutes FROM "StudyLog" WHERE "userId"=${userId} AND day > now() - interval '400 days'
    GROUP BY day ORDER BY day DESC`;
  const map = new Map(rows.map((r) => [new Date(r.day).toISOString().slice(0, 10), r.minutes]));
  const today = studyDate();
  const counts = (d: string) => {
    const m = map.get(d) ?? 0;
    const t = types[d];
    if (t === "revision" || t === "mock") return m > 0 ? "yes" : "no";
    if (t === "rest") return "skip";
    return m >= min ? "yes" : "no";
  };
  let streak = 0;
  for (let i = 0; i < 400; i++) {
    const d = new Date(new Date(today).getTime() - i * 864e5).toISOString().slice(0, 10);
    const c = counts(d);
    if (c === "yes") streak++;
    else if (c === "skip") continue;
    else if (i > 0) break; // today may still be in progress
  }
  const week = [...Array(7)].map((_, i) => {
    const d = new Date(new Date(today).getTime() - (6 - i) * 864e5).toISOString().slice(0, 10);
    return { day: d, minutes: Math.round(map.get(d) ?? 0) };
  });
  const days14 = [...Array(14)].filter((_, i) => (map.get(new Date(new Date(today).getTime() - i * 864e5).toISOString().slice(0, 10)) ?? 0) >= min).length;
  const heat = [...Array(371)].map((_, i) => {
    const d = new Date(new Date(today).getTime() - (370 - i) * 864e5).toISOString().slice(0, 10);
    return { day: d, minutes: Math.round(map.get(d) ?? 0), type: types[d] ?? null };
  });
  let best = 0, run = 0;
  for (const h of heat) { const c = counts(h.day); if (c === "yes") { run++; best = Math.max(best, run); } else if (c === "no" && h.day !== today) run = 0; }
  return { todayMin: Math.round(map.get(today) ?? 0), weekMin: week.reduce((a, w) => a + w.minutes, 0), streak, best, week, days14, heat, totalMin: rows.reduce((a, r) => a + r.minutes, 0) };
}

/** What has been done today (for the mission counters, planner tasks and the header). */
export async function todayProgress(userId: string) {
  const sod = startOfToday();
  const rows = await db.$queryRaw<{ code: string; mode: string; first: boolean; n: bigint }[]>`
    SELECT s.code, a.mode, a."attemptNo" = 1 AS first, count(*) n FROM "Attempt" a JOIN "Question" q ON q.id = a."questionId" JOIN "Subject" s ON s.id = q."subjectId"
    WHERE a."userId" = ${userId} AND a."createdAt" >= ${sod} GROUP BY 1, 2, 3`;
  const sum = (f: (r: (typeof rows)[number]) => boolean) => rows.filter(f).reduce((a, r) => a + n(r.n), 0);
  const newBySubject: Record<string, number> = {};
  for (const r of rows) if (r.first) newBySubject[r.code] = (newBySubject[r.code] ?? 0) + n(r.n);
  const [cards, theory, mocks, speed] = await Promise.all([
    db.flashcard.count({ where: { userId, lastReviewedAt: { gte: sod } } }),
    db.theoryState.count({ where: { userId, lastReviewedAt: { gte: sod } } }),
    db.mockAttempt.count({ where: { userId, submittedAt: { gte: sod } } }),
    db.attempt.count({ where: { userId, createdAt: { gte: sod }, mode: "speed" } }),
  ]);
  return {
    attempts: sum(() => true), newPyqs: sum((r) => r.first), newBySubject,
    revisions: sum((r) => !r.first && (r.mode === "revision" || r.mode === "practice" || r.mode === "speed")),
    cards, theory, recall: cards + theory, mocks, speed,
  };
}

/** Run-rate: unattempted answerable PYQs ÷ days left (keeping a buffer for revision), versus the 7-day average.
 *  `today` counts new questions like `avg7` does (first attempts, unsolved ones included), so it compares with `required`. */
export async function paceStats(userId: string, examDate: string | undefined, bufferDays = 30) {
  const [left, avg7, today, todayAgain] = await Promise.all([
    db.question.count({ where: { duplicateOfId: null, textStatus: { not: "UNRESOLVED" }, correctKey: { not: null }, states: { none: { userId, attempts: { gt: 0 } } } } }),
    db.attempt.count({ where: { userId, attemptNo: 1, createdAt: { gte: new Date(startOfToday().getTime() - 7 * 864e5), lt: startOfToday() } } }),
    db.attempt.count({ where: { userId, attemptNo: 1, createdAt: { gte: startOfToday() } } }),
    db.attempt.count({ where: { userId, attemptNo: { gt: 1 }, createdAt: { gte: startOfToday() } } }),
  ]);
  const daysLeft = examDate ? Math.ceil((new Date(examDate).getTime() - Date.now()) / 864e5) : null;
  const usable = daysLeft != null ? Math.max(1, daysLeft - bufferDays) : null;
  const required = usable ? Math.ceil(left / usable) : null;
  const avg = Math.round(avg7 / 7);
  const status = required == null ? null : avg >= required * 1.1 ? "Ahead" : avg >= required * 0.9 ? "On track" : "Behind";
  return { left, daysLeft, usableDays: usable, required, avg7: avg, today, todayAgain, status, bufferDays };
}

/** New questions tried per study day (first attempts, unsolved ones included, like `paceStats`): the average since the
 *  first day of practice, days off and today included, and the last 7 days ending today. */
export async function dailySolved(userId: string) {
  const start = startOfToday().getTime();
  const [all, recent] = await Promise.all([
    db.attempt.aggregate({ where: { userId, attemptNo: 1 }, _count: true, _min: { createdAt: true } }),
    db.attempt.findMany({ where: { userId, createdAt: { gte: new Date(start - 6 * 864e5) } }, select: { createdAt: true, attemptNo: true } }),
  ]);
  const first = all._min.createdAt ? studyDate(all._min.createdAt) : null;
  const days = first ? Math.round((Date.parse(studyDate()) - Date.parse(first)) / 864e5) + 1 : 0;
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = studyDate(start - (6 - i) * 864e5);
    const mine = recent.filter((r) => studyDate(r.createdAt) === day);
    const fresh = mine.filter((r) => r.attemptNo === 1).length;
    return { day, fresh, again: mine.length - fresh };
  });
  return { total: all._count, first, days, avg: days ? all._count / days : 0, week, weekTotal: week.reduce((a, w) => a + w.fresh, 0) };
}

/**
 * Where marks are actually leaking (no "untouched chapter" items here):
 * negative marking, high-error patterns, slow-but-accurate chapters and the dominant mistake type.
 */
export async function markLeaks(userId: string, target: Record<string, number>) {
  const since = new Date(Date.now() - 30 * 864e5);
  const [neg, sure, mocks, pats, chs, cat] = await Promise.all([
    db.attempt.count({ where: { userId, isCorrect: false, createdAt: { gte: since } } }),
    db.attempt.count({ where: { userId, isCorrect: false, confidence: 3, createdAt: { gte: since } } }),
    db.mockAttempt.findMany({ where: { userId, submittedAt: { gte: since } }, select: { result: true } }),
    db.$queryRaw<{ id: string; slug: string; name: string; att: bigint; cor: bigint }[]>`
      SELECT p.id, p.slug, p.name, count(*) att, count(*) FILTER (WHERE a."isCorrect") cor
      FROM "Attempt" a JOIN "QuestionPattern" qp ON qp."questionId" = a."questionId" JOIN "Pattern" p ON p.id = qp."patternId"
      WHERE a."userId" = ${userId} AND a."isCorrect" IS NOT NULL GROUP BY 1,2,3 HAVING count(*) >= 5 ORDER BY count(*) FILTER (WHERE a."isCorrect") ::float / count(*) LIMIT 4`,
    db.$queryRaw<{ id: string; name: string; code: string; att: bigint; cor: bigint; avg_ms: number }[]>`
      SELECT c.id, c.name, s.code, count(*) att, count(*) FILTER (WHERE a."isCorrect") cor, avg(a."timeMs")::float avg_ms
      FROM "Attempt" a JOIN "Question" q ON q.id = a."questionId" JOIN "Chapter" c ON c.id = q."chapterId" JOIN "Subject" s ON s.id = q."subjectId"
      WHERE a."userId" = ${userId} AND a."isCorrect" IS NOT NULL GROUP BY 1,2,3 HAVING count(*) >= 15`,
    db.errorEntry.groupBy({ by: ["category"], where: { userId, resolved: false, category: { not: "UNTAGGED" } }, _count: true, orderBy: { _count: { category: "desc" } }, take: 1 }),
  ]);
  const items: { tone: "red" | "yellow"; text: string; href: string; marks?: number }[] = [];
  const mockNeg = mocks.reduce((a, m) => a + Number((m.result as { negativeLoss?: number } | null)?.negativeLoss ?? 0), 0);
  if (neg > 0) items.push({ tone: "red", marks: neg, text: `Negative marking: ${neg} wrong answers in 30 days = −${neg} marks at Tier-II marking${sure ? `, ${sure} of them answered as "certain"` : ""}${mockNeg ? `; −${mockNeg} in mocks` : ""}. Skip what you cannot narrow to two options.`, href: "/errors?sev=red" });
  for (const p of pats) {
    const acc = n(p.cor) / n(p.att);
    if (acc < 0.65) items.push({ tone: acc < 0.5 ? "red" : "yellow", marks: Math.round((n(p.att) - n(p.cor)) * 4), text: `${p.name}: ${Math.round(acc * 100)}% over ${n(p.att)} attempts.`, href: `/patterns/${p.slug}` });
  }
  for (const c of chs) {
    const acc = n(c.cor) / n(c.att), avg = c.avg_ms / 1000, tgt = target[c.code] ?? 45;
    if (acc >= 0.7 && avg > tgt * 1.3) items.push({ tone: "yellow", text: `${c.name}: ${Math.round(acc * 100)}% right but ${Math.round(avg)}s per question vs ${tgt}s. Time lost here costs questions elsewhere.`, href: `/practice/start?mode=chapter&chapter=${c.id}&status=slow&hardcap=1` });
  }
  if (cat[0] && cat[0]._count >= 3) items.push({ tone: "red", text: `Most common open mistake type: ${cat[0].category.replace(/_/g, " ").toLowerCase()} (${cat[0]._count}).`, href: `/errors?category=${cat[0].category}` });
  return items.slice(0, 7);
}

/** Chapters with many PYQs that you have not started, or have not touched for 14+ days. */
export async function untouchedChapters(userId: string) {
  const ch = await chapterStats(userId);
  const fresh = ch.filter((c) => c.attempted === 0 && c.total >= 20).sort((a, b) => b.total - a.total).slice(0, 5);
  const stale = ch.filter((c) => c.attempted > 0 && c.last && Date.now() - new Date(c.last).getTime() > 14 * 864e5).slice(0, 3);
  return { fresh, stale };
}

export async function recentMistakes(userId: string, take = 6) {
  return db.errorEntry.findMany({
    where: { userId, resolved: false },
    orderBy: { updatedAt: "desc" },
    take,
    select: { id: true, severity: true, category: true, wrongCount: true, question: { select: { id: true, code: true, text: true, subject: { select: { code: true } } } } },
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
    { id: string; slug: string; name: string; code: string; chapter: string | null; parent: string | null; total: bigint; attempted: bigint; green: bigint; mastered: bigint; att: bigint; cor: bigint; avg_ms: number | null; due: bigint; theory: bigint }[]
  >`
    SELECT p.id, p.slug, p.name, s.code, c.name chapter, p."parentId" parent,
      count(DISTINCT qp."questionId") total,
      count(DISTINCT qs."questionId") FILTER (WHERE qs.attempts>0) attempted,
      count(DISTINCT qs."questionId") FILTER (WHERE qs.color='green') green,
      count(DISTINCT qs."questionId") FILTER (WHERE qs.mastered) mastered,
      (SELECT count(*) FROM "Attempt" a JOIN "QuestionPattern" x ON x."questionId"=a."questionId" WHERE x."patternId"=p.id AND a."userId"=${userId} AND a."isCorrect" IS NOT NULL) att,
      (SELECT count(*) FROM "Attempt" a JOIN "QuestionPattern" x ON x."questionId"=a."questionId" WHERE x."patternId"=p.id AND a."userId"=${userId} AND a."isCorrect") cor,
      (SELECT avg(a."timeMs")::float FROM "Attempt" a JOIN "QuestionPattern" x ON x."questionId"=a."questionId" WHERE x."patternId"=p.id AND a."userId"=${userId} AND a."isCorrect" IS NOT NULL) avg_ms,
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
      green: n(r.green), mastered: n(r.mastered), attempts: att, accuracy, avgSec: r.avg_ms == null ? null : r.avg_ms / 1000, coverage, due: n(r.due), theory: n(r.theory), level,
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
  const rows = await db.$queryRaw<{ day: string; att: bigint; cor: bigint; avg_ms: number; rev: bigint; rev_cor: bigint }[]>`
    SELECT to_char(("createdAt" AT TIME ZONE 'Asia/Kolkata')::date, 'YYYY-MM-DD') AS day, count(*) att,
      count(*) FILTER (WHERE "isCorrect") cor, avg("timeMs")::float avg_ms,
      count(*) FILTER (WHERE "attemptNo">1) rev, count(*) FILTER (WHERE "attemptNo">1 AND "isCorrect") rev_cor
    FROM "Attempt" WHERE "userId"=${userId} AND "isCorrect" IS NOT NULL AND "createdAt" > now() - (${days} || ' days')::interval
    GROUP BY 1 ORDER BY 1`;
  return rows.map((r) => ({
    day: r.day.slice(5, 10), attempts: n(r.att), accuracy: n(r.att) ? Math.round((100 * n(r.cor)) / n(r.att)) : 0,
    avgSec: Math.round(r.avg_ms / 100) / 10, retention: n(r.rev) ? Math.round((100 * n(r.rev_cor)) / n(r.rev)) : null,
  }));
}

export async function errorBreakdown(userId: string) {
  const rows = await db.errorEntry.groupBy({ by: ["category"], where: { userId }, _count: true, orderBy: { _count: { category: "desc" } } });
  return rows.map((r) => ({ category: r.category, count: r._count }));
}

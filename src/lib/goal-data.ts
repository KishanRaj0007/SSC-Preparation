import "server-only";
import { cache } from "react";
import { Prisma } from "@prisma/client";
import type { Settings } from "./auth";
import { db } from "./db";
import { addDays, daysBetween, GOAL_FROM, GOAL_SUBJECTS, HAND_STEPS, monthStart, paceStatus, perDay, revisionStep, weekStart, type HandStep, type Subject } from "./goal";
import { SQL_LEAF } from "./goal-bank";
import { dayStartHour, endOfToday, startOfToday, studyDate } from "./questions";
import { SQL_SERVED, SQL_UNVERIFIED, textOk } from "./text-status";

type Nums = { total: number; done: number; att: number; cor: number; ms: number; asked: number; bad: number; red: number; yellow: number; green: number };
type Sums = Nums & { left: number; accuracy: number | null; avgSec: number | null };
export type GoalLeaf = Sums & { id: string | null; slug: string | null; name: string };
export type GoalChapter = Sums & { id: string; slug: string; name: string; s: string; leaves: GoalLeaf[]; finishedOn: string | null };
const KEYS = ["total", "done", "att", "cor", "ms", "asked", "bad", "red", "yellow", "green"] as const;
const sums = (rows: Nums[]): Sums => {
  const x = Object.fromEntries(KEYS.map((k) => [k, rows.reduce((a, r) => a + r[k], 0)])) as Nums;
  return { ...x, left: x.total - x.done, accuracy: x.att ? x.cor / x.att : null, avgSec: x.att ? x.ms / x.att / 1000 : null };
};

/** The goal's questions with this user's work on them. Done = tried at least once (right, wrong or unsolved) or retired. */
const sqlGoal = (userId: string) => Prisma.sql`${SQL_LEAF},
  mine AS (
    SELECT "questionId" q, min("createdAt") first, count(*) FILTER (WHERE "isCorrect" IS NOT NULL) att, count(*) FILTER (WHERE "isCorrect") cor,
      sum("timeMs") FILTER (WHERE "isCorrect" IS NOT NULL) ms
    FROM "Attempt" WHERE "userId"=${userId} GROUP BY 1),
  goal AS (
    SELECT s.code::text s, coalesce(leaf.c, q."chapterId") c, leaf.id p, leaf.slug, leaf.name, q."examYear">=2022 recent, ${SQL_UNVERIFIED} bad,
      coalesce(qs.attempts>0 OR qs."retiredAt" IS NOT NULL, false) done, least(mine.first, qs."retiredAt") at, qs.color, mine.att, mine.cor, mine.ms
    FROM "Question" q JOIN "Subject" s ON s.id=q."subjectId" LEFT JOIN leaf ON leaf.q=q.id
      LEFT JOIN "QuestionState" qs ON qs."questionId"=q.id AND qs."userId"=${userId} LEFT JOIN mine ON mine.q=q.id
    WHERE ${SQL_SERVED} AND q."examYear">=${GOAL_FROM})`;

/** Every chapter with its patterns, the ones asked most in CGL since 2022 first, and what was done on which study day. */
export const goalBank = cache(async (userId: string, skip: boolean) => {
  const ok = Prisma.sql`NOT (g.bad AND ${skip}::boolean)`;
  const [rows, days] = await Promise.all([
    db.$queryRaw<(Nums & { s: string; c: string; cslug: string; cn: string; p: string | null; slug: string | null; name: string | null })[]>`
      WITH ${sqlGoal(userId)}
      SELECT g.s, g.c, c.slug cslug, c.name cn, g.p, g.slug, g.name,
        count(*) FILTER (WHERE ${ok})::int total, count(*) FILTER (WHERE ${ok} AND done)::int done, count(*) FILTER (WHERE bad)::int bad,
        count(*) FILTER (WHERE ${ok} AND recent)::int asked, coalesce(sum(att) FILTER (WHERE ${ok}), 0)::int att, coalesce(sum(cor) FILTER (WHERE ${ok}), 0)::int cor,
        coalesce(sum(ms) FILTER (WHERE ${ok}), 0)::float ms, count(*) FILTER (WHERE ${ok} AND color='red')::int red,
        count(*) FILTER (WHERE ${ok} AND color='yellow')::int yellow, count(*) FILTER (WHERE ${ok} AND color='green')::int green
      FROM goal g JOIN "Chapter" c ON c.id=g.c GROUP BY 1,2,3,4,5,6,7`,
    db.$queryRaw<{ s: string; c: string; day: string; n: number }[]>`
      WITH ${sqlGoal(userId)}
      SELECT g.s, g.c, to_char(g.at + interval '5 hours 30 minutes' - ${dayStartHour()}::int * interval '1 hour', 'YYYY-MM-DD') AS day, count(*)::int n
      FROM goal g WHERE done AND at IS NOT NULL AND ${ok} GROUP BY 1,2,3`,
  ]);
  const last = new Map<string, string>();
  for (const d of days) if (d.day > (last.get(d.c) ?? "")) last.set(d.c, d.day);
  const byChapter = new Map<string, typeof rows>();
  for (const r of rows) byChapter.set(r.c, [...(byChapter.get(r.c) ?? []), r]);
  const chapters: GoalChapter[] = [...byChapter.values()].map((rs) => {
    const x = sums(rs), { c, cslug, cn, s } = rs[0];
    const leaves = rs.filter((r) => r.total).sort((a, b) => b.asked - a.asked || b.total - a.total).map((r) => ({ ...sums([r]), id: r.p, slug: r.slug, name: r.name ?? "Other questions" }));
    return { ...x, id: c, slug: cslug, name: cn, s, leaves, finishedOn: x.left ? null : last.get(c) ?? null };
  }).filter((c) => c.total).sort((a, b) => b.asked - a.asked || b.total - a.total);
  return { chapters, days };
});

/** Everything the Goal Tracker, the Command Centre and the Planner show about the goal. */
export async function goalOverview(userId: string, s: Pick<Settings, "examDate" | "bufferDays" | "skipUnverified">) {
  const { chapters, days } = await goalBank(userId, s.skipUnverified);
  const today = studyDate(), end = s.examDate ? addDays(s.examDate.slice(0, 10), -(s.bufferDays ?? 30)) : null;
  const daysLeft = end ? Math.max(1, daysBetween(today, end)) : null;
  const firstDay = days.reduce((a, d) => (d.day < a ? d.day : a), today);
  const from = { today, week: weekStart(today), month: monthStart(today) > firstDay ? monthStart(today) : firstDay, last7: addDays(today, -7) };
  const count = (list: typeof days, a: string, b = "9999") => list.reduce((n, d) => n + (d.day >= a && d.day < b ? d.n : 0), 0);
  const group = (codes: string[]) => {
    const cs = chapters.filter((c) => codes.includes(c.s)), ds = days.filter((d) => codes.includes(d.s)), x = sums(cs), today_ = count(ds, today);
    const avg7 = count(ds, from.last7, today) / 7, need = daysLeft ? perDay(x.left, today_, daysLeft) : null;
    return {
      ...x, chapters: cs, finished: cs.filter((c) => !c.left).length, today: today_, week: count(ds, from.week), month: count(ds, from.month), avg7, need,
      status: need == null ? null : paceStatus(avg7, need), finishOn: x.left === 0 ? today : avg7 > 0 ? addDays(today, Math.ceil(x.left / avg7)) : null,
    };
  };
  const core = group(GOAL_SUBJECTS.filter((c) => c !== "GA"));
  const coreDays = days.filter((d) => d.s !== "GA" && d.s !== "COMPUTER"), gsDays = days.filter((d) => d.s === "GA");
  const first = coreDays.reduce<string | null>((a, d) => (!a || d.day < a ? d.day : a), null), span = first ? daysBetween(first, today) + 1 : 0;
  return {
    today, end, daysLeft, bufferDays: s.bufferDays ?? 30, from,
    all: group(GOAL_SUBJECTS), core, gs: group(["GA"]),
    subjects: GOAL_SUBJECTS.map((code) => ({ code: code as Subject, ...group([code]) })), computer: group(["COMPUTER"]),
    daily: { first, days: span, total: core.done, avg: span ? core.done / span : 0, week: Array.from({ length: 7 }, (_, i) => { const d = addDays(today, i - 6); return { day: d, fresh: count(coreDays, d, addDays(d, 1)), gs: count(gsDays, d, addDays(d, 1)) }; }) },
  };
}
export type GoalOverview = Awaited<ReturnType<typeof goalOverview>>;

/** Today's daily method: revision and new problems counted from real work, the other three steps as ticked by hand (kept in GoalDay.plan.ticks). */
export async function methodToday(userId: string, s: Pick<Settings, "dailyRevisionCap" | "skipUnverified">, core: { today: number; need: number | null }) {
  const [due, revised, [day]] = await Promise.all([
    db.questionState.count({ where: { userId, suspended: false, retiredAt: null, dueAt: { lte: endOfToday() }, question: textOk(s.skipUnverified) } }),
    db.attempt.groupBy({ by: ["questionId"], where: { userId, mode: "revision", createdAt: { gte: startOfToday() } } }),
    db.$queryRaw<{ ticks: Partial<Record<HandStep, boolean>> | null }[]>`SELECT plan->'ticks' ticks FROM "GoalDay" WHERE "userId"=${userId} AND day=${studyDate()}::date`,
  ]);
  const ticks = day?.ticks ?? {};
  const revise = revisionStep(due, revised.length, s.dailyRevisionCap);
  const fresh = { n: core.today, target: core.need, done: core.need != null && core.today >= core.need };
  const hand = Object.fromEntries(HAND_STEPS.map((k) => [k, ticks[k] === true])) as Record<HandStep, boolean>;
  return { revise, fresh, hand, count: [revise.done, fresh.done, ...Object.values(hand)].filter(Boolean).length };
}

/** Bonus questions by chapter: how many there are, how many are still open, and how many of those are from the two years just before the goal. */
export const bonusByChapter = (userId: string, skip: boolean) => db.$queryRaw<{ s: string; c: string; name: string; total: number; left: number; near: number; bad: number }[]>`
  SELECT s.code::text s, c.id c, c.name, count(*) FILTER (WHERE ok)::int total, count(*) FILTER (WHERE ok AND open)::int "left", count(*) FILTER (WHERE ok AND open AND y>=${GOAL_FROM - 2})::int near, count(*) FILTER (WHERE bad)::int bad
  FROM (SELECT q."subjectId", q."chapterId", q."examYear" y, ${SQL_UNVERIFIED} bad, NOT (${SQL_UNVERIFIED} AND ${skip}::boolean) ok, qs."questionId" IS NULL open
    FROM "Question" q LEFT JOIN "QuestionState" qs ON qs."questionId"=q.id AND qs."userId"=${userId} AND (qs.attempts>0 OR qs."retiredAt" IS NOT NULL)
    WHERE ${SQL_SERVED} AND coalesce(q."examYear", 0)<${GOAL_FROM}) x
  JOIN "Subject" s ON s.id=x."subjectId" JOIN "Chapter" c ON c.id=x."chapterId" GROUP BY 1,2,3 ORDER BY 5 DESC`;

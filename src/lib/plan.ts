import "server-only";
import { db } from "./db";
import { startOfToday } from "./questions";
import { todayProgress } from "./stats";

/**
 * Auto-tracking for planner tasks. Metrics:
 *  revisions · new · new:<SUBJECT> · cards · mock · attempts · speed · errors  → counted for today
 *  pattern:<id> → today's attempts on that pattern
 *  chapter:<id> → cumulative: answerable PYQs of the chapter attempted at least once (e.g. 48/200)
 */
export async function taskProgress(userId: string, tasks: { id: string; metric: string | null; day: Date }[]) {
  const out = new Map<string, number>();
  const sod = startOfToday();
  const todayIso = new Date(sod.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
  const need = tasks.filter((t) => t.metric);
  if (!need.length) return out;
  const today = await todayProgress(userId);
  for (const t of need) {
    const m = t.metric!;
    if (m.startsWith("chapter:")) {
      out.set(t.id, await db.questionState.count({ where: { userId, attempts: { gt: 0 }, question: { chapterId: m.slice(8), duplicateOfId: null } } }));
      continue;
    }
    if (t.day.toISOString().slice(0, 10) !== todayIso) continue; // daily metrics only for today
    if (m.startsWith("pattern:")) {
      out.set(t.id, await db.attempt.count({ where: { userId, createdAt: { gte: sod }, question: { patterns: { some: { patternId: m.slice(8) } } } } }));
    } else if (m.startsWith("new:")) out.set(t.id, today.newBySubject[m.slice(4)] ?? 0);
    else if (m === "revisions") out.set(t.id, today.revisions);
    else if (m === "new") out.set(t.id, today.newPyqs);
    else if (m === "cards") out.set(t.id, today.recall);
    else if (m === "mock") out.set(t.id, today.mocks);
    else if (m === "speed") out.set(t.id, today.speed);
    else if (m === "attempts" || m === "errors") out.set(t.id, today.attempts);
  }
  return out;
}

/** Due revisions per day for the next `days` days (overdue folded into today). */
export async function revisionForecast(userId: string, days = 14) {
  const rows = await db.$queryRaw<{ d: string; n: bigint }[]>`
    SELECT to_char(greatest(("dueAt" AT TIME ZONE 'Asia/Kolkata')::date, (now() AT TIME ZONE 'Asia/Kolkata')::date), 'YYYY-MM-DD') d, count(*) n
    FROM "QuestionState" WHERE "userId" = ${userId} AND NOT suspended AND "retiredAt" IS NULL AND "dueAt" < now() + (${days} || ' days')::interval
    GROUP BY 1 ORDER BY 1`;
  const map = new Map(rows.map((r) => [r.d, Number(r.n)]));
  const base = new Date(Date.now() + 5.5 * 3600e3);
  return [...Array(days)].map((_, i) => {
    const d = new Date(base.getTime() + i * 864e5).toISOString().slice(0, 10);
    return { day: d, due: map.get(d) ?? 0 };
  });
}

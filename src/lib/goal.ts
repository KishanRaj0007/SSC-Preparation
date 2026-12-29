/**
 * Goal Tracker rules (pure, unit-tested).
 *
 * The goal is every question from GOAL_FROM on; older ones are bonus. Nothing is planned day by day: each number is worked
 * out again from what is really left, spread evenly over the days until the revision buffer before the exam. The four
 * subjects run side by side, so all of them are at about the same percentage at any time and finish together.
 */
export const GOAL_FROM = 2018;
export type Subject = "MATH" | "REASONING" | "ENGLISH" | "GA";
export const GOAL_SUBJECTS: Subject[] = ["MATH", "REASONING", "ENGLISH", "GA"];

export const addDays = (d: string, n: number) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
/** Monday of the week. */
export const weekStart = (d: string) => addDays(d, -((new Date(d).getUTCDay() + 6) % 7));
export const monthStart = (d: string) => `${d.slice(0, 7)}-01`;
export const nextMonth = (d: string) => { const [y, m] = d.split("-").map(Number); return new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10); };

/** Questions needed per day from today on. What was done today still belongs to today's share, so the number holds still during the day. */
export const perDay = (left: number, doneToday: number, daysLeft: number) => Math.ceil((left + doneToday) / Math.max(1, daysLeft));

/** The ideal number for a period [from, to) that is running: its share of everything that was open when it began. `end` is the first day after the plan. */
export function target(left: number, doneInPeriod: number, from: string, to: string, end: string) {
  const all = daysBetween(from, end), mine = daysBetween(from, to < end ? to : end);
  return all <= 0 ? left + doneInPeriod : Math.ceil(((left + doneInPeriod) * mine) / all);
}

/** Going through the chapters in order: which ones are finished after `n` more questions, and how far the next one is. */
export function reach<T extends { left: number; total: number }>(chapters: T[], n: number): { finished: T[]; next: { chapter: T; share: number } | null } {
  const finished: T[] = [];
  for (const c of chapters) {
    if (!c.left) continue;
    if (n >= c.left) { n -= c.left; finished.push(c); } else return { finished, next: { chapter: c, share: (c.total - c.left + n) / c.total } };
  }
  return { finished, next: null };
}

/** The ideal position at the end of every month from `today` to the end of the plan, for one subject. */
export function milestones<T extends { left: number; total: number }>(chapters: T[], today: string, end: string) {
  const left = chapters.reduce((a, c) => a + c.left, 0), days = Math.max(1, daysBetween(today, end));
  const out: { month: string; n: number; finished: T[]; next: { chapter: T; share: number } | null }[] = [];
  let before = 0, seen = 0;
  for (let m = today; m < end; m = nextMonth(m)) {
    const to = nextMonth(m) < end ? nextMonth(m) : end;
    const by = Math.round((left * daysBetween(today, to)) / days), r = reach(chapters, by);
    out.push({ month: monthStart(m), n: by - before, finished: r.finished.slice(seen), next: r.next });
    before = by; seen = r.finished.length;
  }
  return out;
}

/** The steps of the daily method that are ticked by hand; the first two are counted from real work. */
export const HAND_STEPS = ["write", "reread", "gs"] as const;
export type HandStep = (typeof HAND_STEPS)[number];

/** Today's revision: everything that was due, up to the daily cap. `due` is what is still waiting, `revised` what was revised today. */
export function revisionStep(due: number, revised: number, cap: number) {
  const target = Math.min(due + revised, cap);
  return { n: Math.min(revised, target), target, done: revised >= target };
}

export const paceStatus = (avg: number, need: number) => (avg >= need * 1.1 ? "Ahead" : avg >= need * 0.9 ? "On track" : "Behind");

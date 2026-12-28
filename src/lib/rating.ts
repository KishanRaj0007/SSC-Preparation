/**
 * The CGL rating: a Codeforces-style number worked out from your own answers (pure, unit-tested).
 * It is always recomputed from the full history, so it can go down as well as up and cannot drift.
 *
 * 1. Credit per question: correct within the exam target time = 1, falling evenly to 0.5 at three times the target;
 *    × 0.5 with a hint; a guess = 0.25; unsolved = 0; wrong = −1/3 (the exam's own +3 / −1 marking).
 *    First and latest try count half each, so both skill and memory matter. Repeats on the same day are ignored.
 * 2. Skill = credit over the last 200 questions of the subject ÷ 200. Missing questions count as 0.
 * 3. Breadth = chapters covered, weighted by their share of past papers. A chapter is full at 50 correct questions.
 * 4. Subject strength = skill × (0.4 + 0.6 × breadth).
 * 5. Practice = the average of subject strengths, weighted by Tier-II marks (Maths 90, Reasoning 90, English 135, GA 75).
 * 6. Mocks = the last 5 full mocks: 40% of the marks or less = 0, rising evenly to 1 at 100%. A missing mock counts as 0; retakes do not count.
 * 7. Rating = 800 + 2400 × (0.65 × practice + 0.35 × mocks).
 */
export const BASE = 800, SPAN = 2400, WINDOW = 200, CHAPTER_FULL = 50, MOCKS = 5, MOCK_FLOOR = 0.4, W_PRACTICE = 0.65, W_MOCKS = 0.35;
export const MARKS: Record<string, number> = { MATH: 90, REASONING: 90, ENGLISH: 135, GA: 75 };
/** Exam pace in seconds. Fixed here on purpose: changing the targets in Settings must not change the rating. */
export const PACE: Record<string, [tier1: number, tier2: number]> = { MATH: [36, 60], REASONING: [30, 45], ENGLISH: [25, 40], GA: [15, 25] };
const TOTAL_MARKS = Object.values(MARKS).reduce((a, b) => a + b, 0);

export type RankColor = "gray" | "green" | "cyan" | "blue" | "violet" | "orange" | "red";
export type Rank = { min: number; max: number | null; title: string; color: RankColor; colorName: string; meaning: string };
export const RANKS: Rank[] = [
  { min: 0, max: 1199, title: "Newbie", color: "gray", colorName: "Gray", meaning: "Starting out: few questions, or only one or two subjects opened" },
  { min: 1200, max: 1399, title: "Pupil", color: "green", colorName: "Green", meaning: "All subjects started, basics forming" },
  { min: 1400, max: 1599, title: "Specialist", color: "cyan", colorName: "Cyan", meaning: "Steady accuracy, main chapters under way" },
  { min: 1600, max: 1899, title: "Expert", color: "blue", colorName: "Blue", meaning: "Good accuracy and speed in every subject, over much of the syllabus" },
  { min: 1900, max: 2099, title: "Candidate Master", color: "violet", colorName: "Violet", meaning: "Broad coverage, now backed by full mock tests" },
  { min: 2100, max: 2299, title: "Master", color: "orange", colorName: "Orange", meaning: "Strong in every subject, solid mock scores" },
  { min: 2300, max: 2399, title: "International Master", color: "orange", colorName: "Orange", meaning: "Strong and fast, few weak chapters left" },
  { min: 2400, max: 2599, title: "Grandmaster", color: "red", colorName: "Red", meaning: "About 70–75% in mocks, with nearly the whole syllabus covered" },
  { min: 2600, max: 2999, title: "International Grandmaster", color: "red", colorName: "Red", meaning: "About 80–90% in mocks, with accuracy and speed to match" },
  { min: 3000, max: null, title: "Legendary Grandmaster", color: "red", colorName: "Red", meaning: "Close to perfect in practice and in mocks" },
];
export const rankOf = (r: number) => [...RANKS].reverse().find((x) => r >= x.min) ?? RANKS[0];
export const nextRank = (r: number): Rank | null => RANKS[RANKS.indexOf(rankOf(r)) + 1] ?? null;

export type Answer = { q: string; subject: string; chapter: string; tier: number | null; correct: boolean | null; answered: boolean; sec: number; guessed: boolean; hint: boolean; day: string };
export type MockResult = { pct: number; day: string };
/** Share of the subject's past-paper questions that each chapter has: { MATH: { chapterId: 0.12 } } */
export type Shares = Record<string, Record<string, number>>;

/** null = cannot be graded (the question has no confirmed key). */
export function credit(a: Answer): number | null {
  if (!a.answered) return 0;
  if (a.correct === null) return null;
  if (!a.correct) return -1 / 3;
  if (a.guessed) return 0.25;
  const pace = PACE[a.subject]?.[a.tier === 2 ? 1 : 0] ?? 45;
  const over = Math.min(1, Math.max(0, (a.sec / pace - 1) / 2)); // 0 at the target, 1 at three times the target
  return (1 - 0.5 * over) * (a.hint ? 0.5 : 1);
}

type Seen = { first: number; last: number; day: string; chapter: string; known: boolean };
export type SubjectRating = { code: string; rating: number; skill: number; breadth: number; strength: number; counted: number; questions: number };
export type Snapshot = { rating: number; practice: number; mocks: number; mockCount: number; subjects: SubjectRating[] };

/** Feed answers and mocks in time order, then take a snapshot whenever a rating is needed. */
export class Rater {
  private seen: Record<string, Map<string, Seen>> = Object.fromEntries(Object.keys(MARKS).map((k) => [k, new Map()]));
  private known: Record<string, number> = {};
  private mocks: number[] = [];
  constructor(private shares: Shares) {}

  answer(a: Answer) {
    const map = this.seen[a.subject];
    const c = credit(a);
    if (!map || c === null) return; // Computer is only qualifying, so it has no part in the rating
    const old = map.get(a.q);
    if (old?.day === a.day) return;
    const known = !!a.correct && !a.guessed;
    this.known[a.chapter] = (this.known[a.chapter] ?? 0) + Number(known) - Number(old?.known ?? false);
    map.delete(a.q); // re-insert at the end: the map is ordered by latest try
    map.set(a.q, { first: old?.first ?? c, last: c, day: a.day, chapter: a.chapter, known });
  }
  mock(m: MockResult) { this.mocks.push(Math.min(1, Math.max(0, (m.pct - MOCK_FLOOR) / (1 - MOCK_FLOOR)))); }

  snapshot(): Snapshot {
    const subjects = Object.keys(MARKS).map((code) => {
      const last = [...this.seen[code].values()].slice(-WINDOW);
      const skill = Math.max(0, last.reduce((s, x) => s + (x.first + x.last) / 2, 0) / WINDOW);
      const breadth = Object.entries(this.shares[code] ?? {}).reduce((s, [ch, w]) => s + w * Math.min(1, (this.known[ch] ?? 0) / CHAPTER_FULL), 0);
      const strength = skill * (0.4 + 0.6 * breadth);
      return { code, skill, breadth, strength, rating: Math.round(BASE + SPAN * strength), counted: last.length, questions: this.seen[code].size };
    });
    const practice = subjects.reduce((s, x) => s + x.strength * MARKS[x.code], 0) / TOTAL_MARKS;
    const mocks = this.mocks.slice(-MOCKS).reduce((s, x) => s + x, 0) / MOCKS;
    return { rating: Math.round(BASE + SPAN * (W_PRACTICE * practice + W_MOCKS * mocks)), practice, mocks, mockCount: Math.min(MOCKS, this.mocks.length), subjects };
  }
}

export type Point = { day: string; rating: number; change: number; answers: number };
export type Rating = Snapshot & { history: Point[]; best: number; gains: { code: string; gain: number }[]; mockGain: number };

/** The rating now, its value at the end of every study day, and what would raise it most. */
export function rate(answers: Answer[], mocks: MockResult[], shares: Shares): Rating {
  const build = () => new Rater(shares);
  const r = build();
  const days = [...new Set([...answers.map((a) => a.day), ...mocks.map((m) => m.day)])].sort();
  const history: Point[] = [];
  let i = 0, j = 0, prev = BASE;
  for (const day of days) {
    const from = i;
    for (; i < answers.length && answers[i].day <= day; i++) r.answer(answers[i]);
    for (; j < mocks.length && mocks[j].day <= day; j++) r.mock(mocks[j]);
    const { rating } = r.snapshot();
    history.push({ day, rating, change: rating - prev, answers: i - from });
    prev = rating;
  }
  const now = r.snapshot();
  // What if: 50 new questions of one subject, correct and in time, spread over the chapters asked most
  const after = (extra: (x: Rater) => void) => { const x = build(); answers.forEach((a) => x.answer(a)); mocks.forEach((m) => x.mock(m)); extra(x); return x.snapshot().rating - now.rating; };
  const gains = Object.keys(MARKS).map((code) => ({
    code,
    gain: after((x) => {
      const top = Object.entries(shares[code] ?? {}).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([ch]) => ch);
      for (let k = 0; k < 50 && top.length; k++) x.answer({ q: `what-if-${k}`, subject: code, chapter: top[k % top.length], tier: 1, correct: true, answered: true, sec: 0, guessed: false, hint: false, day: "what-if" });
    }),
  })).sort((a, b) => b.gain - a.gain);
  return { ...now, history, best: Math.max(BASE, ...history.map((h) => h.rating)), gains, mockGain: after((x) => x.mock({ pct: 0.6, day: "what-if" })) };
}

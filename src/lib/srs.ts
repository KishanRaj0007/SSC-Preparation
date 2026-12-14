/**
 * Revision scheduler (no AI required) — a strict interval ladder.
 *
 * Ladder (default, editable in Settings): 1 → 3 → 7 → 15 → 30 → 60 days, then every 60 days for ever.
 *
 * 1. Every attempt gets a quality grade 0–5 from correctness, guessing, confidence, hint use and
 *    speed versus the target time for that subject and tier (Tier-I and Tier-II targets differ).
 * 2. The grade moves the question on the ladder:
 *      clean correct (grade 4–5)          → climb ONE rung; the next review is that rung's gap.
 *      correct but slow / unsure / hint (3) → stay on the same rung; same gap again.
 *      guessed correct (2)                → back to rung 1 (due tomorrow); not counted as a lapse.
 *      wrong or "can't solve" (0)          → back to rung 1 (due tomorrow); a lapse if it had been learnt.
 *    At the top rung the gap stays at the last value (60 days), so learnt questions loop every 60 days.
 * 3. A colour (red / yellow / green) summarises the state for the UI.
 * Load balancing (practice.ts) may move a review of 7+ days by up to ±10% of the gap to a lighter day.
 */

export type AttemptSignal = {
  correct: boolean | null; // null = skipped / gave up
  timeMs: number;
  targetMs: number;
  confidence: 1 | 2 | 3; // low, medium, high
  guessed: boolean;
  hintUsed: boolean;
};

export type SrsState = {
  attempts: number;
  correct: number;
  wrong: number;
  guessedCount: number;
  streak: number;
  lapses: number;
  stage: number; // rungs climbed: 0 = not learnt yet, ladder.length = top (loops)
  ease: number;
  intervalDays: number;
  dueAt: Date | null;
  lastAttemptAt: Date | null;
  avgTimeMs: number;
  bestTimeMs: number | null;
};

export const DEFAULT_LADDER = [1, 3, 7, 15, 30, 60];

export const EMPTY_STATE: SrsState = {
  attempts: 0, correct: 0, wrong: 0, guessedCount: 0, streak: 0, lapses: 0, stage: 0, ease: 2.5,
  intervalDays: 0, dueAt: null, lastAttemptAt: null, avgTimeMs: 0, bestTimeMs: null,
};

export function gradeAttempt(a: AttemptSignal): number {
  if (!a.correct) return 0;
  if (a.guessed) return 2;
  let q = 5;
  const slow = a.timeMs > a.targetMs * 1.5;
  if (a.hintUsed) q -= 1;
  if (a.confidence === 1) q -= 1;
  if (a.confidence === 2 && q === 5) q = 4; // medium confidence is never "perfect"
  if (slow) q = Math.min(q, 3); // right but too slow: not yet exam-ready
  return Math.max(3, q);
}

export type Outcome = SrsState & {
  grade: number;
  color: "red" | "yellow" | "green";
  needsSpeed: boolean;
  mastered: boolean;
  lastCorrect: boolean;
};

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** Gap (days) for a stage: stage 1 = first rung … stage ≥ ladder.length = last rung (loops). */
export function rungDays(stage: number, ladder = DEFAULT_LADDER) {
  return ladder[clamp(stage, 1, ladder.length) - 1];
}

/** Pure function: previous state + attempt -> next state. */
export function schedule(prev: SrsState, a: AttemptSignal, now: Date, opts: { ladder?: number[] } = {}): Outcome {
  const ladder = opts.ladder?.length ? opts.ladder : DEFAULT_LADDER;
  const top = ladder.length;
  const grade = gradeAttempt(a);
  const s: SrsState = { ...prev };
  const wasLearned = prev.stage >= 2;

  s.attempts += 1;
  s.lastAttemptAt = now;
  s.avgTimeMs = Math.round((prev.avgTimeMs * prev.attempts + a.timeMs) / s.attempts);
  if (a.correct) s.bestTimeMs = prev.bestTimeMs == null ? a.timeMs : Math.min(prev.bestTimeMs, a.timeMs);
  if (a.correct) s.correct += 1;
  else s.wrong += 1;
  if (a.guessed) s.guessedCount += 1;

  let interval: number;
  if (grade === 0) {
    if (wasLearned) s.lapses += 1;
    s.streak = 0;
    s.stage = 0;
    s.ease = clamp(s.ease - 0.2, 1.3, 3.0);
    interval = ladder[0];
  } else if (grade === 2) {
    s.streak = 0;
    s.stage = 0;
    s.ease = clamp(s.ease - 0.1, 1.3, 3.0);
    interval = ladder[0];
  } else if (grade === 3) {
    // right, but not clean: repeat the current rung
    s.streak = 0;
    s.ease = clamp(s.ease - 0.05, 1.3, 3.0);
    interval = rungDays(Math.max(1, s.stage), ladder);
  } else {
    s.streak += 1;
    s.stage = Math.min(top, prev.stage + 1);
    if (grade === 5) s.ease = clamp(s.ease + 0.05, 1.3, 3.0);
    interval = rungDays(s.stage, ladder);
  }

  s.intervalDays = interval;
  s.dueAt = new Date(now.getTime() + interval * 864e5);

  const slow = !!a.correct && a.timeMs > a.targetMs * 1.5;
  const accuracy = s.correct / s.attempts;
  let color: Outcome["color"];
  if (grade <= 2 || (s.wrong >= 2 && accuracy < 0.6)) color = "red";
  else if (grade === 3 || accuracy < 0.75 || s.lapses >= 2) color = "yellow";
  else color = "green";

  return {
    ...s,
    grade,
    color,
    needsSpeed: slow,
    // mastered: on one of the two top rungs after at least three clean answers in a row
    mastered: s.streak >= 3 && s.stage >= top - 1 && color === "green",
    lastCorrect: !!a.correct,
  };
}

/** Flashcard / theory recall on the same ladder: 0 forgot, 1 hard, 2 good, 3 easy. */
export function scheduleRecall(
  prev: { stage: number; ease: number; lapses?: number },
  result: 0 | 1 | 2 | 3,
  now: Date,
  ladder: number[] = DEFAULT_LADDER,
) {
  let stage = prev.stage;
  let ease = prev.ease;
  let lapses = prev.lapses ?? 0;
  let interval: number;
  if (result === 0) {
    if (stage >= 2) lapses += 1;
    stage = 0;
    ease = clamp(ease - 0.2, 1.3, 3);
    interval = ladder[0];
  } else if (result === 1) {
    ease = clamp(ease - 0.15, 1.3, 3);
    interval = rungDays(Math.max(1, stage), ladder); // repeat the rung
    stage = Math.max(stage, 1);
  } else {
    stage = Math.min(ladder.length, stage + (result === 3 ? 2 : 1));
    if (result === 3) ease = clamp(ease + 0.1, 1.3, 3);
    interval = rungDays(stage, ladder);
  }
  return { stage, ease, lapses, dueAt: new Date(now.getTime() + interval * 864e5) };
}

/** Spread reviews: for gaps of 7+ days, if the ideal day is busy, pick the lightest day within ±10%. */
export function balanceDue(ideal: Date, intervalDays: number, loadByDay: Map<string, number>, cap: number) {
  if (intervalDays < 7) return ideal;
  const spread = Math.max(1, Math.round(intervalDays * 0.1));
  let best = ideal;
  let bestLoad = loadByDay.get(ideal.toISOString().slice(0, 10)) ?? 0;
  if (bestLoad < cap * 0.8) return ideal;
  for (let d = -spread; d <= spread; d++) {
    const cand = new Date(ideal.getTime() + d * 864e5);
    const load = loadByDay.get(cand.toISOString().slice(0, 10)) ?? 0;
    if (load < bestLoad) {
      best = cand;
      bestLoad = load;
    }
  }
  return best;
}

/**
 * Backlog smoothing: given overdue items (oldest first) and the existing load for the next days,
 * returns new due dates so that no day exceeds `cap`, filling today first.
 */
export function smoothBacklog(itemCount: number, existingLoad: number[], cap: number): number[] {
  const load = [...existingLoad];
  const out: number[] = [];
  for (let i = 0; i < itemCount; i++) {
    let d = load.findIndex((n) => n < cap);
    if (d < 0) d = load.indexOf(Math.min(...load)); // every day full: put it on the lightest
    load[d] += 1;
    out.push(d);
  }
  return out;
}

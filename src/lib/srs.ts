/**
 * Adaptive revision scheduler (no AI required).
 *
 * 1. Every attempt is turned into a quality grade 0–5 from correctness,
 *    guessing, confidence, hint use and speed vs. the subject's target time.
 * 2. The grade moves the question along an interval ladder (default
 *    1-3-7-15-30-60 days, user-configurable) — not blindly: an "ease" factor
 *    personalises the spacing, slow answers get shorter intervals plus a
 *    speed flag, guessed answers come back quickly, repeated failures
 *    (lapses) shorten future intervals, and weak related patterns pull the
 *    review closer.
 * 3. A colour (red / yellow / green) summarises the state for the UI.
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
  stage: number;
  ease: number;
  intervalDays: number;
  dueAt: Date | null;
  lastAttemptAt: Date | null;
  avgTimeMs: number;
  bestTimeMs: number | null;
};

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
  if (slow) q -= 1;
  if (a.confidence === 2 && q === 5) q = 4; // medium confidence is never "perfect"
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

/** Pure function: previous state + attempt -> next state. */
export function schedule(
  prev: SrsState,
  a: AttemptSignal,
  now: Date,
  opts: { ladder?: number[]; patternAccuracy?: number | null } = {},
): Outcome {
  const ladder = opts.ladder?.length ? opts.ladder : [1, 3, 7, 15, 30, 60];
  const grade = gradeAttempt(a);
  const s: SrsState = { ...prev };
  const elapsedDays = prev.lastAttemptAt ? (now.getTime() - prev.lastAttemptAt.getTime()) / 864e5 : 0;
  const wasLearned = prev.stage >= 2;

  s.attempts += 1;
  s.lastAttemptAt = now;
  s.avgTimeMs = Math.round((prev.avgTimeMs * prev.attempts + a.timeMs) / s.attempts);
  if (a.correct) s.bestTimeMs = prev.bestTimeMs == null ? a.timeMs : Math.min(prev.bestTimeMs, a.timeMs);
  if (a.correct) s.correct += 1;
  else s.wrong += 1;
  if (a.guessed) s.guessedCount += 1;

  const ladderAt = (stage: number) => {
    if (stage < ladder.length) return ladder[stage];
    // beyond the ladder: keep growing with ease, capped at 180 days
    return Math.min(180, ladder[ladder.length - 1] * Math.pow(s.ease / 2.5 + 0.5, stage - ladder.length + 1));
  };

  let interval: number;
  if (grade === 0) {
    if (wasLearned) s.lapses += 1;
    s.streak = 0;
    s.stage = 0;
    s.ease = clamp(s.ease - 0.2, 1.3, 3.0);
    // failed twice in a row (or repeatedly forgotten) -> back the same/next day
    const repeatFail = prev.attempts > 0 && prev.streak === 0 && prev.wrong > 0;
    interval = repeatFail || s.lapses >= 2 ? 0.5 : 1;
  } else if (grade === 2) {
    // guessed correctly: treat as not yet known, but not as a failure
    s.streak = 0;
    s.stage = Math.max(0, Math.min(prev.stage, 1));
    s.ease = clamp(s.ease - 0.1, 1.3, 3.0);
    interval = ladderAt(s.stage) * 0.7;
  } else {
    s.streak += 1;
    const jump = grade === 5 && s.streak >= 2 ? 2 : 1;
    s.stage = prev.stage + jump;
    if (grade === 5) s.ease = clamp(s.ease + 0.05, 1.3, 3.0);
    if (grade === 3) s.ease = clamp(s.ease - 0.05, 1.3, 3.0);
    const factor = grade === 3 ? 0.6 : grade === 4 ? s.ease / 2.5 : (s.ease / 2.5) * 1.15;
    interval = ladderAt(s.stage - 1) * factor;
    // remembered despite an overdue review -> evidence of stronger memory
    if (grade >= 4 && prev.intervalDays > 0 && elapsedDays > prev.intervalDays) {
      interval = Math.max(interval, elapsedDays * (s.ease / 2.5) * 0.9);
    }
  }
  // lapsed items never get the full spacing again too quickly
  if (s.lapses > 0 && grade >= 3) interval *= Math.max(0.5, 1 - 0.15 * s.lapses);
  // weak related pattern -> review sooner
  if (opts.patternAccuracy != null && opts.patternAccuracy < 0.5 && grade >= 3) interval *= 0.8;

  interval = clamp(interval, 0.25, 180);
  s.intervalDays = Math.round(interval * 100) / 100;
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
    mastered: s.streak >= 3 && s.stage >= 4 && color === "green",
    lastCorrect: !!a.correct,
  };
}

/** Flashcard / theory recall scheduling: result 0 forgot, 1 hard, 2 good, 3 easy. */
export function scheduleRecall(
  prev: { stage: number; ease: number; lapses?: number },
  result: 0 | 1 | 2 | 3,
  now: Date,
  ladder: number[] = [1, 3, 7, 15, 30, 60],
) {
  let stage = prev.stage;
  let ease = prev.ease;
  let lapses = prev.lapses ?? 0;
  let interval: number;
  if (result === 0) {
    if (stage >= 2) lapses += 1;
    stage = 0;
    ease = clamp(ease - 0.2, 1.3, 3);
    interval = 0.4; // later today / tomorrow morning
  } else {
    stage += result === 3 ? 2 : 1;
    if (result === 1) ease = clamp(ease - 0.15, 1.3, 3);
    if (result === 3) ease = clamp(ease + 0.1, 1.3, 3);
    const base = stage - 1 < ladder.length ? ladder[stage - 1] : Math.min(180, ladder[ladder.length - 1] * 1.8 ** (stage - ladder.length));
    interval = base * (result === 1 ? 0.6 : ease / 2.5);
  }
  return { stage, ease, lapses, dueAt: new Date(now.getTime() + clamp(interval, 0.25, 180) * 864e5) };
}

/** Spread reviews: within ±10% of the ideal interval pick the lightest day. */
export function balanceDue(ideal: Date, intervalDays: number, loadByDay: Map<string, number>, cap: number) {
  if (intervalDays < 3) return ideal;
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

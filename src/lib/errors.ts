/**
 * Error Notebook pipeline (pure, unit-tested).
 *
 * Every graded attempt is turned into an event. Mistakes create or update one entry per question:
 *   red    — missed 2+ times, missed while "certain" (sure-but-wrong), or relapsed after being resolved
 *   yellow — first miss, a correct guess (luck), or an ego-trap (correct but more than 2× the target time)
 *   green  — proven fixed: 2 clean answers in a row (3 if it was red). Clean = correct, not guessed,
 *            within the target time, confidence at least "fairly sure".
 * A green entry that is missed again is reopened as red and marked "relapsed".
 */
export type ErrEvent = "wrong" | "guess" | "slow" | "clean" | "unclean";
export type ErrState = { severity: "red" | "yellow" | "green"; wrongCount: number; cleanStreak: number; resolved: boolean; relapsed: boolean };

export function classifyEvent(a: { correct: boolean | null; guessed: boolean; timeMs: number; targetMs: number; confidence: number }): ErrEvent {
  if (!a.correct) return "wrong";
  if (a.guessed) return "guess";
  if (a.timeMs > a.targetMs * 2) return "slow";
  if (a.timeMs <= a.targetMs && a.confidence >= 2) return "clean";
  return "unclean";
}

/** Returns the next state, or null when no entry should exist (a clean answer on a question with no history). */
export function nextErrorState(prev: ErrState | null, ev: ErrEvent, sure = false): ErrState | null {
  if (ev === "wrong") {
    const wrongCount = (prev?.wrongCount ?? 0) + 1;
    const relapsed = !!prev && (prev.resolved || prev.severity === "green");
    return {
      severity: wrongCount >= 2 || sure || relapsed ? "red" : "yellow",
      wrongCount, cleanStreak: 0, resolved: false, relapsed: relapsed || !!prev?.relapsed,
    };
  }
  if (!prev) {
    if (ev === "guess" || ev === "slow") return { severity: "yellow", wrongCount: 0, cleanStreak: 0, resolved: false, relapsed: false };
    return null;
  }
  if (prev.resolved) return prev; // already proven; only a new miss reopens it
  if (ev === "clean") {
    const cleanStreak = prev.cleanStreak + 1;
    const need = prev.severity === "red" ? 3 : 2;
    return cleanStreak >= need ? { ...prev, cleanStreak, severity: "green", resolved: true } : { ...prev, cleanStreak };
  }
  return { ...prev, cleanStreak: 0 };
}

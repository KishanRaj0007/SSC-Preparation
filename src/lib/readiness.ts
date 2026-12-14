/**
 * ASO readiness estimate (pure, unit-tested). It is an estimate from your own practice data,
 * not an official probability: SSC normalisation, cut-offs and post preferences are not modelled.
 *
 * 1. Per subject, accuracy is shrunk towards 50% when there are few attempts (5 imaginary right + 5 wrong),
 *    then discounted a little for unseen material: acc × (0.9 + 0.1 × coverage).
 * 2. Speed decides how much of the section you can attempt: rate = min(1, target / your average time).
 * 3. Tier-II Paper-I marking (+3 / −1): expected marks = questions × rate × (3·acc − 1·(1 − acc)).
 *    Section sizes: Maths 30, Reasoning 30, English 45, GA 25 (390 marks).
 * 4. If you have Tier-II mocks, the projection is blended 50/50 with your average mock score (scaled to 390).
 * 5. Readiness = chance the score clears the target, using a normal curve around the projection with a
 *    spread of 30 marks (20 once there are 3+ full mocks). Consistency nudges it: 14-day study regularity.
 */
export type SubjectInput = { code: string; attempts: number; correct: number; avgSec: number | null; targetSec: number; coverage: number };
export type ReadinessInput = { subjects: SubjectInput[]; mockAvgPct: number | null; mockCount: number; studyDays14: number; target: number };

export const T2_SECTIONS: Record<string, number> = { MATH: 30, REASONING: 30, ENGLISH: 45, GA: 25 };

function phi(z: number) {
  // standard normal CDF (Abramowitz–Stegun 7.1.26)
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2);
  return z >= 0 ? (1 + y) / 2 : (1 - y) / 2;
}

export function readiness(inp: ReadinessInput) {
  const parts = Object.entries(T2_SECTIONS).map(([code, q]) => {
    const s = inp.subjects.find((x) => x.code === code);
    const att = s?.attempts ?? 0;
    const accRaw = att ? (s!.correct / att) : null;
    const acc = ((s?.correct ?? 0) + 5) / (att + 10) * (0.9 + 0.1 * Math.min(1, s?.coverage ?? 0));
    const rate = Math.min(1, s?.avgSec ? s.targetSec / s.avgSec : 0.8);
    const marks = Math.max(0, q * rate * (3 * acc - (1 - acc)));
    return { code, questions: q, max: q * 3, accuracy: accRaw, effectiveAccuracy: acc, attemptRate: rate, projected: Math.round(marks * 10) / 10 };
  });
  const model = parts.reduce((a, p) => a + p.projected, 0);
  const projected = inp.mockAvgPct != null && inp.mockCount > 0 ? 0.5 * model + 0.5 * inp.mockAvgPct * 390 : model;
  const sd = inp.mockCount >= 3 ? 20 : 30;
  const consistency = Math.min(1, inp.studyDays14 / 12); // 12+ study days out of 14 = fully consistent
  const base = phi((projected - inp.target) / sd);
  const pct = Math.round(100 * Math.max(0, Math.min(1, base * (0.85 + 0.15 * consistency))));
  const totalAttempts = inp.subjects.reduce((a, s) => a + s.attempts, 0);
  return { pct, projected: Math.round(projected), model: Math.round(model), parts, sd, consistency, enoughData: totalAttempts >= 200 };
}

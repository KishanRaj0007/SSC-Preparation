/** How many questions one practice set holds. The user types any number; an empty box means "all that match". */
export const MAX_SET = 1000; // the player's own limit; larger filters continue with "Next batch"

/** Reads a typed count: empty or "all" → the most a set can hold; anything unusable → the fallback. */
export function parseCount(raw: string | null | undefined, fallback: number, max = MAX_SET) {
  if (raw === null || raw === undefined) return fallback;
  if (raw.trim() === "" || raw === "all") return max;
  const n = Math.floor(Number(raw));
  return Number.isFinite(n) && n >= 1 ? Math.min(n, max) : fallback;
}

/** The number last used in a tab: null = all. `def` applies until the user has started a set from that tab. */
export const countFor = (s: { counts?: Record<string, number | null> }, tab: string, def: number | null = null) => {
  const v = s.counts?.[tab];
  return v === undefined ? def : v;
};
export const COUNT_TABS = ["practice", "revision", "weak", "speed", "mixed", "papers", "pattern", "coverage", "errors", "bookmarks", "collections", "upsolve", "bonus", "goal"];

/** Where to reopen a practice set: the first open question from the saved position on, else the first open one
 *  anywhere, else (everything answered) the start. `open` = not answered and not hidden. */
export function resumeIndex(ids: string[], position: number, open: (id: string) => boolean) {
  const next = ids.findIndex((q, i) => i >= position && open(q));
  return next >= 0 ? next : Math.max(0, ids.findIndex(open));
}

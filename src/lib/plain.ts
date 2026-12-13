/** One-line preview of markdown question text for lists (figures shown as a marker, emphasis removed). */
export function plain(md: string | null | undefined): string {
  if (!md) return "";
  return md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " [figure] ")
    .replace(/\\\$/g, "$")
    .replace(/(\*\*|__)/g, "")
    .replace(/\|/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

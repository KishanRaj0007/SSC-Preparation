import type { RankColor } from "@/lib/rating";
import { cx } from "./ui";

export const rankColor = (c: RankColor) => `var(--r-${c})`;

/** Round icon with the first letter, in the rating colour. */
export function Avatar({ name, color, size }: { name: string; color: RankColor; size: number }) {
  return (
    <span aria-hidden className="grid shrink-0 place-items-center rounded-full font-display font-bold text-white"
      style={{ width: size, height: size, fontSize: size * 0.45, background: `linear-gradient(135deg, color-mix(in srgb, var(--r-${color}-2) 80%, var(--r-${color})), var(--r-${color}-2))`, boxShadow: `0 0 0 ${size > 48 ? 3 : 1.5}px var(--r-${color})` }}>
      {name[0]?.toUpperCase()}
    </span>
  );
}

/** An id in its rating colour. From 3000 the first letter takes the text colour, as on Codeforces. */
export function Handle({ name, color, legendary, className }: { name: string; color: RankColor; legendary?: boolean; className?: string }) {
  return <span className={cx("font-bold", className)} style={{ color: rankColor(color) }}>{legendary ? <><span className="text-text">{name[0]}</span>{name.slice(1)}</> : name}</span>;
}

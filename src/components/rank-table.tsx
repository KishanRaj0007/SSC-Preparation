"use client";
import { useState } from "react";
import { RANKS, rankOf } from "@/lib/rating";
import { cx } from "./ui";

/** The rating table. "Try" recolours the site for a look; it is not saved. */
export function RankTable({ rating, themed }: { rating: number; themed: boolean }) {
  const mine = rankOf(rating);
  const [shown, setShown] = useState<string | null>(null);
  const paint = (title: string | null) => {
    const el = document.querySelector<HTMLElement>("[data-app-root]");
    const color = title ? RANKS.find((r) => r.title === title)!.color : themed ? mine.color : null;
    if (el) { if (color) el.dataset.rank = color; else delete el.dataset.rank; }
    setShown(title);
  };
  return (
    <div>
      <div className="scroll-thin relative overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="text-left text-xs text-muted"><tr><th className="py-1.5 pl-2">Rating</th><th>Color</th><th>Title</th><th>What it means for CGL</th><th>From where you are</th><th><span className="sr-only">Preview</span></th></tr></thead>
          <tbody>
            {[...RANKS].reverse().map((r) => {
              const color = `var(--r-${r.color})`, me = r === mine;
              return (
                <tr key={r.title} className="border-t border-line" style={me ? { background: `color-mix(in srgb, ${color} 14%, transparent)` } : undefined}>
                  <td className="whitespace-nowrap py-2 pl-2 font-bold tabular-nums" style={{ color }}>{r.max === null ? `≥ ${r.min}` : r.min === 0 ? `≤ ${r.max}` : `${r.min} – ${r.max}`}</td>
                  <td className="pr-4 font-semibold" style={{ color }}>{r.colorName}</td>
                  <td className="whitespace-nowrap pr-3 font-bold" style={{ color }}>{r.max === null ? <><span className="text-text">L</span>{r.title.slice(1)}</> : r.title}</td>
                  <td className="pr-3 text-muted">{r.meaning}</td>
                  <td className="whitespace-nowrap pr-3 tabular-nums">{me ? <b>You are here ({rating})</b> : r.min > rating ? <span className="text-muted">+{r.min - rating}</span> : <span className="text-muted">reached</span>}</td>
                  <td className="pr-2 text-right"><button className={cx("btn btn-ghost btn-sm", shown === r.title && "border-violet")} onClick={() => paint(shown === r.title ? null : r.title)} aria-label={`Try the ${r.title} colours`}>{shown === r.title ? "Undo" : "Try"}</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted">{shown ? <>Showing the {shown} colours. <button className="font-semibold text-violet underline" onClick={() => paint(null)}>Back to mine</button></> : "Press Try to see the site in that rank’s colours. It is only a preview."} Ranges, titles and colours are those of Codeforces. Your number is not a Codeforces rating and cannot be compared with one.</p>
    </div>
  );
}

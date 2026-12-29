import { cx } from "./ui";

/** "0%" only when nothing is done and "100%" only when everything is. */
export const share = (done: number, total: number) => {
  const p = total ? (done / total) * 100 : 0;
  return p === 0 ? "0%" : p < 1 ? "<1%" : p < 10 ? `${(Math.floor(p * 10) / 10).toFixed(1)}%` : `${Math.floor(p)}%`;
};

/** A battery that fills with green as questions are done; the empty part is red. */
export function Battery({ done, total, big, className }: { done: number; total: number; big?: boolean; className?: string }) {
  const p = total ? (done / total) * 100 : 0;
  return (
    <span className={cx("flex items-center", className)} role="img" aria-label={`${share(done, total)} done`} title={`${done} of ${total} done`}>
      <span className={cx("block flex-1 overflow-hidden border-2 p-[2px]", big ? "h-10 rounded-xl" : "h-6 rounded-md", p >= 100 ? "border-ok" : "border-line-2")}>
        <span className={cx("block h-full overflow-hidden bg-bad/25", big ? "rounded-lg" : "rounded-[3px]")}>
          <span className="goal-fill block h-full" style={{ width: `${p > 0 ? Math.max(p, 1.5) : 0}%` }} />
        </span>
      </span>
      <span className={cx("shrink-0 rounded-r-sm", big ? "h-4 w-1.5" : "h-2.5 w-1", p >= 100 ? "bg-ok" : "bg-line-2")} />
    </span>
  );
}

const COLORS = ["#22c55e", "#4ade80", "#facc15", "#38bdf8", "#f472b6", "#a78bfa"];
/** Paper confetti for a chapter finished today. Decorative; hidden for people who ask for less motion. */
export function Confetti() {
  return (
    <div className="goal-confetti" aria-hidden="true">
      {Array.from({ length: 70 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, background: COLORS[i % COLORS.length], animationDelay: `${(i % 14) * 0.09}s`, animationDuration: `${2.2 + (i % 5) * 0.35}s` }} />
      ))}
    </div>
  );
}

export const shortDay = (d: string, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) => new Date(d).toLocaleDateString("en-IN", { timeZone: "UTC", ...o });
export const secs = (x: number | null) => (x == null ? "—" : `${Math.round(x)}s`);
export const accTone = (a: number | null) => (a == null ? "text-faint" : a >= 0.75 ? "text-ok" : a >= 0.55 ? "text-warn" : "text-bad");

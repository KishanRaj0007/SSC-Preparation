import { BookOpenText, Calculator, Clock, Cpu, Globe, Puzzle } from "lucide-react";
import Link from "next/link";
import { fmt, pct, SUBJECT_SHORT, subjectColor } from "./ui";

const ICON = { MATH: Calculator, REASONING: Puzzle, ENGLISH: BookOpenText, GA: Globe, COMPUTER: Cpu } as const;

type Row = { code: string; unique: number; attempted: number; accuracy: number | null; avgSec: number | null; red: number; yellow: number; green: number };

const tint = (c: string) => ({ background: `linear-gradient(150deg, color-mix(in srgb, ${c} 20%, var(--panel)), color-mix(in srgb, ${c} 5%, var(--panel)) 65%)`, borderColor: `color-mix(in srgb, ${c} 45%, var(--line))` });

/** One colourful tile per subject: attempted, accuracy, average time, and how strong the attempted questions are. */
export function SubjectTile({ x, targetSec }: { x: Row; targetSec: number }) {
  const c = subjectColor(x.code);
  const Icon = ICON[x.code as keyof typeof ICON] ?? BookOpenText;
  const acc = x.accuracy == null ? "text-faint" : x.accuracy >= 0.75 ? "text-ok" : x.accuracy >= 0.55 ? "text-warn" : "text-bad";
  const speed = x.avgSec == null ? "text-faint" : x.avgSec <= targetSec ? "text-ok" : x.avgSec <= targetSec * 1.5 ? "text-warn" : "text-bad";
  const parts = [["strong", x.green, "bg-ok"], ["improving", x.yellow, "bg-warn"], ["weak", x.red, "bg-bad"]] as const;
  const rated = x.green + x.yellow + x.red;
  const share = x.unique ? (x.attempted / x.unique) * 100 : 0;
  return (
    <Link href={`/practice?subject=${x.code}`} className="block rounded-2xl border p-4 transition-transform hover:-translate-y-0.5" style={tint(c)}>
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white" style={{ background: `color-mix(in srgb, ${c} 82%, black)` }}><Icon size={21} /></span>
        <span className="font-display text-lg font-bold">{SUBJECT_SHORT[x.code]}</span>
        <span className="ml-auto text-sm font-semibold tabular-nums text-muted">{share > 0 && share < 0.1 ? "<0.1" : share.toFixed(share > 0 && share < 10 ? 1 : 0)}% of bank</span>
      </div>
      <div className="mt-4 grid grid-cols-[1.25fr_1fr_1fr] gap-2">
        <div><div className="font-display text-[26px] font-bold leading-none tabular-nums">{fmt(x.attempted)}</div><div className="mt-1.5 text-[13px] text-muted">of {fmt(x.unique)} tried</div></div>
        <div><div className={`font-display text-[26px] font-bold leading-none tabular-nums ${acc}`}>{x.accuracy == null ? "—" : pct(x.accuracy)}</div><div className="mt-1.5 text-[13px] text-muted">accuracy</div></div>
        <div title={`Tier-II target: ${targetSec} seconds`}><div className={`font-display text-[26px] font-bold leading-none tabular-nums ${speed}`}>{x.avgSec == null ? "—" : `${Math.round(x.avgSec)}s`}</div><div className="mt-1.5 text-[13px] text-muted">avg (goal {targetSec}s)</div></div>
      </div>
      {rated > 0 ? (<>
        <div className="mt-4 flex h-2.5 gap-0.5 overflow-hidden rounded-full">
          {parts.map(([l, n, bg]) => n > 0 && <div key={l} className={bg} style={{ width: `${(n / rated) * 100}%` }} />)}
        </div>
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[13px]">
          {parts.map(([l, n, bg]) => <span key={l} className="inline-flex items-center gap-1.5 text-muted"><span className={`h-2.5 w-2.5 rounded-full ${bg}`} /><b className="tabular-nums text-text">{n}</b>{l}</span>)}
        </div>
      </>) : (<>
        <div className="mt-4 h-2.5 rounded-full bg-panel-2" />
        <div className="mt-2 text-[13px] text-muted">{x.unique === 0 ? "No questions imported yet." : "Not started. Tap to practise."}</div>
      </>)}
    </Link>
  );
}

/** Study hours for the last 7 days, in the same tile style. */
export function StudyTile({ week, weekMin }: { week: { day: string; minutes: number }[]; weekMin: number }) {
  const max = Math.max(60, ...week.map((w) => w.minutes));
  return (
    <div className="flex flex-col rounded-2xl border p-4" style={tint("var(--violet)")}>
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl brand-bar text-white"><Clock size={21} /></span>
        <span className="font-display text-lg font-bold">Study hours</span>
        <span className="ml-auto text-right"><b className="font-display text-xl tabular-nums">{(weekMin / 60).toFixed(1)} h</b><span className="block text-[13px] text-muted">last 7 days</span></span>
      </div>
      <div className="mt-3 flex min-h-24 flex-1 items-end gap-2">
        {week.map((w) => (
          <div key={w.day} className="flex flex-1 flex-col items-center gap-1" title={`${w.day}: ${(w.minutes / 60).toFixed(1)} h`}>
            <span className="text-xs font-semibold tabular-nums">{w.minutes > 0 ? (w.minutes / 60).toFixed(1) : ""}</span>
            <div className={`w-full rounded-t-md ${w.minutes > 0 ? "brand-bar" : "bg-panel-2"}`} style={{ height: `${Math.max(4, (w.minutes / max) * 56)}px` }} />
            <span className="text-xs text-muted">{new Date(w.day).toLocaleDateString("en-IN", { timeZone: "UTC", weekday: "short" })}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

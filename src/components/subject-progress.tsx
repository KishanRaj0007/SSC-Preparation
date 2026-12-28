import { BookOpenText, Calculator, ChartColumn, Clock, Cpu, Globe, Puzzle } from "lucide-react";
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

type Daily = { total: number; first: string | null; days: number; avg: number; week: { day: string; fresh: number; again: number }[]; weekTotal: number };
const PLOT = 120;
const dayLabel = (d: string, o: Intl.DateTimeFormatOptions) => new Date(d).toLocaleDateString("en-IN", { timeZone: "UTC", ...o });

/** Average new problems per day, with the last 7 days as bars. */
export function DailySolved({ d, needed }: { d: Daily; needed: number | null }) {
  const max = Math.max(10, ...d.week.map((w) => w.fresh));
  const avg = d.avg > 0 && d.avg < 10 ? d.avg.toFixed(1) : fmt(Math.round(d.avg));
  return (
    <section className="rounded-2xl border p-4 md:p-5" style={tint("var(--r-cyan)")}>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-white" style={{ background: "color-mix(in srgb, var(--r-cyan) 70%, black)" }}><ChartColumn size={24} /></span>
          <div>
            <div className="text-sm font-semibold text-muted">Current average</div>
            <div className="font-display text-4xl font-bold leading-tight tabular-nums">{avg} <span className="text-base font-semibold text-muted">problems / day</span></div>
          </div>
        </div>
        <div className="text-sm text-muted sm:ml-auto sm:text-right">
          {d.first ? <div><b className="tabular-nums text-text">{fmt(d.total)}</b> new problems in <b className="tabular-nums text-text">{d.days}</b> day{d.days === 1 ? "" : "s"}, since {dayLabel(d.first, { day: "numeric", month: "short" })}</div> : <div>Your average starts with your first problem.</div>}
          {needed != null && <div>Needed: <b className="tabular-nums text-text">{fmt(needed)}</b> / day</div>}
        </div>
      </div>
      <div className="mt-5 flex justify-between text-sm"><span className="font-semibold">Last 7 days</span><span className="text-muted"><b className="tabular-nums text-text">{fmt(d.weekTotal)}</b> problems</span></div>
      <div className="mt-2">
        <div className="flex gap-2 sm:gap-4">
          {d.week.map((w, i) => (
            <div key={w.day} className="min-w-0 flex-1 text-center" title={`${dayLabel(w.day, { weekday: "long", day: "numeric", month: "short" })}: ${w.fresh} new${w.again ? `, ${w.again} done again` : ""}`}>
              <div className="flex flex-col items-center justify-end border-b hairline" style={{ height: PLOT + 24 }}>
                <span className={`text-sm font-bold tabular-nums ${w.fresh ? "" : "text-faint"}`}>{w.fresh}</span>
                {w.fresh > 0 && <div className="mt-1 w-full max-w-14 rounded-t-md" style={{ height: Math.max(4, (w.fresh / max) * PLOT), background: "var(--r-cyan)" }} />}
              </div>
              <div className={`mt-1.5 text-[13px] ${i === 6 ? "font-bold" : "text-muted"}`}>{i === 6 ? "Today" : dayLabel(w.day, { weekday: "short" })}</div>
              <div className="text-xs text-muted">{dayLabel(w.day, { day: "numeric" })}<span className="max-sm:hidden"> {dayLabel(w.day, { month: "short" })}</span></div>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-3 text-xs text-muted">New problems you tried, right, wrong or unsolved; ones you did again are not counted.</p>
    </section>
  );
}

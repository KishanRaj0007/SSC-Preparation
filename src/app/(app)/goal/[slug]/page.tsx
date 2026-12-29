import { ChevronRight, Play, RotateCcw } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SORT_OPTIONS } from "@/components/filter-fields";
import { accTone, Battery, secs, share } from "@/components/goal";
import { MatchCount, MultiSelect } from "@/components/multi-select";
import { CountInput } from "@/components/set-size";
import { TextFilter } from "@/components/text-filter";
import { Card, fmt, PageHeader, pct, Stat, SUBJECT_SHORT } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { GOAL_FROM } from "@/lib/goal";
import { goalBank } from "@/lib/goal-data";
import { sessionCounts } from "@/lib/practice-progress";
import { countFor } from "@/lib/set-size";
import { buildWhere, filterQuery, usableWhere, type QFilter } from "@/lib/questions";

export const metadata = { title: "Choose your set" };

const WHICH: [string, string, QFilter["status"]][] = [["unattempted", "Unsolved", "unattempted"], ["solved", "Solved: re-attempt", "solved"], ["incorrect", "Last attempt wrong or unsolved", "incorrect"], ["all", "All", undefined]];
const MARKS = [["red", "Red (weak)"], ["yellow", "Yellow (improving)"], ["green", "Green (strong)"], ["slow", "Too slow"], ["guessed", "Guessed before"], ["bookmarked", "Bookmarked"], ["upsolve", "Marked Up-solve"]];
const TRIED_ONLY = ["slowest", "missed"]; // orders that need an earlier attempt
const MORE = ["tier", "mark", "q", "yearFrom", "yearTo", "hardcap", "silent"];

/** One chapter of the Goal Tracker: choose what to practise, then start. Without a choice it serves the newest unsolved problems. */
export default async function GoalChapterPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(), { slug } = await params, sp = await searchParams;
  const s = settingsOf(user), skip = s.skipUnverified;
  const c = (await goalBank(user.id, skip)).chapters.find((x) => x.slug === slug);
  if (!c) notFound();
  const all = (k: string) => ([] as string[]).concat(sp[k] ?? []).flatMap((x) => x.split(",")).filter(Boolean);
  const one = (k: string) => ([] as string[]).concat(sp[k] ?? [])[0];

  // the same rules the practice set uses, so each number is what Start can serve
  const where = async (status: QFilter["status"]) => ({ AND: [await buildWhere(user.id, { goal: true, goalChapter: c.id, status, skipUnverified: skip }), usableWhere(false)] });
  const [counts, years, last] = await Promise.all([
    Promise.all(WHICH.map(async ([, , status]) => db.question.count({ where: await where(status) }))),
    where(undefined).then((w) => db.question.groupBy({ by: ["examYear"], where: w, _count: true, orderBy: { examYear: "desc" } })),
    db.practiceSession.findFirst({ where: { userId: user.id, mode: "goal", filters: { path: ["query"], string_contains: `track=${c.id}` } }, orderBy: { startedAt: "desc" } }),
  ]);
  const open = last && (await sessionCounts(user.id, [last], skip)).get(last.id);
  const home = `/goal?s=${c.s}#${c.s}`, sel = "input !py-2";
  const field = (label: string, input: React.ReactNode) => <div><div className="label">{label}</div>{input}</div>;
  const year = (name: string, label: string) => (
    <select name={name} defaultValue={one(name) ?? ""} className={sel} aria-label={label}><option value="">{label}</option>{years.map((y) => <option key={y.examYear} value={y.examYear!}>{y.examYear}</option>)}</select>
  );

  return (
    <div className="space-y-5">
      <PageHeader kicker={`Goal Tracker · ${SUBJECT_SHORT[c.s]}`} title={c.name} subtitle="Choose what to practise, then press Start. Nothing to choose? Just press Start."
        actions={<Link href={home} className="btn btn-ghost">← Goal Tracker</Link>} />

      <div className="card p-4">
        <div className="flex items-center gap-3"><Battery done={c.done} total={c.total} big className="flex-1" /><b className="font-display text-xl tabular-nums text-ok">{share(c.done, c.total)}</b></div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Done" value={fmt(c.done)} sub={`of ${fmt(c.total)}`} />
          <Stat label="Left" value={fmt(c.left)} tone={c.left ? undefined : "green"} sub={c.left ? "not tried yet" : "chapter completed ✓"} />
          <Stat label="Accuracy" value={<span className={accTone(c.accuracy)}>{pct(c.accuracy)}</span>} sub={`${fmt(c.cor)} of ${fmt(c.att)} answers`} />
          <Stat label="Average time" value={secs(c.avgSec)} sub="per answer" />
        </div>
      </div>

      {one("empty") && <div className="card border-warn/40 p-3 text-sm text-warn">No problems match these filters. Remove one and try again.</div>}
      {last && !!open?.answered && open.left > 0 && (
        <div className="card flex flex-wrap items-center gap-3 border-violet/40 p-3 text-sm">
          <span className="flex-1"><b>You have an unfinished set:</b> {open.answered} of {open.answered + open.left} done. <span className="text-muted">Start makes a new set.</span></span>
          <Link href={`/practice/${last.id}`} className="btn btn-violet btn-sm"><Play className="h-4 w-4" /> Resume it</Link>
        </div>
      )}

      <Card title={<span className="text-base">Your set</span>} action={<Link href={`/goal/${c.slug}`} className="btn btn-ghost btn-sm"><RotateCcw size={14} /> Reset filters</Link>}>
        {/* the key makes the fields follow the address (Reset, or coming back from an empty set) */}
        <form key={filterQuery(sp).toString()} action="/practice/start" method="get" className="space-y-4">
          <input type="hidden" name="mode" value="goal" /><input type="hidden" name="goal" value="1" /><input type="hidden" name="track" value={c.id} /><input type="hidden" name="back" value={`/goal/${c.slug}`} />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {field("Number of questions", <CountInput tab="goal" value={one("limit") ?? (one("tab") ? "" : String(countFor(s, "goal", 20) ?? 20))} className={sel} />)}
            {field("Which questions", (
              <select name="status" defaultValue={one("status") ?? (counts[0] ? "unattempted" : "all")} className={sel} aria-label="Which questions">
                {WHICH.map(([v, l], i) => <option key={v} value={v}>{l} ({fmt(counts[i])})</option>)}
              </select>))}
            {field("Order", (
              <select name="sort" defaultValue={one("sort") ?? "newest"} className={sel} aria-label="Order">
                {SORT_OPTIONS.filter(([v]) => !TRIED_ONLY.includes(v)).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                <optgroup label="Only problems you have tried">{SORT_OPTIONS.filter(([v]) => TRIED_ONLY.includes(v)).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</optgroup>
              </select>))}
            {field("Patterns", <MultiSelect name="leaf" placeholder="All patterns" defaultValues={all("leaf")} options={c.leaves.map((p) => ({ value: p.id ?? "none", label: `${p.name} (${fmt(p.left)} of ${fmt(p.total)} left)` }))} />)}
            {field("Year", <MultiSelect name="year" placeholder={`All years, ${GOAL_FROM} to 2026`} defaultValues={all("year")} options={years.map((y) => ({ value: String(y.examYear), label: `${y.examYear} (${fmt(y._count)})` }))} />)}
          </div>

          <details open={MORE.some((k) => one(k))} className="group/m">
            <summary className="flex cursor-pointer select-none list-none items-center gap-1 text-sm font-semibold text-violet [&::-webkit-details-marker]:hidden"><ChevronRight size={16} className="transition-transform group-open/m:rotate-90" /> More filters</summary>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {field("Tier", <MultiSelect name="tier" placeholder="Tier-I and Tier-II" defaultValues={all("tier")} options={[{ value: "1", label: "Tier-I" }, { value: "2", label: "Tier-II" }]} />)}
              {field("Year range", <div className="flex items-center gap-1.5">{year("yearFrom", "From")}<span className="text-faint">–</span>{year("yearTo", "To")}</div>)}
              {field("Keyword", <input name="q" defaultValue={one("q") ?? ""} placeholder="A word in the question" className={sel} aria-label="Keyword" />)}
              {field("My marks", <><MultiSelect name="mark" placeholder="Any mark" defaultValues={all("mark")} options={MARKS.map(([value, label]) => ({ value, label }))} /><p className="mt-1 text-xs text-muted">Most marks are on problems you have tried, so also set “Which questions” to All.</p></>)}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" name="hardcap" value="1" defaultChecked={one("hardcap") === "1"} /> Stop each question at its target time</label>
              <label className="flex items-center gap-2"><input type="checkbox" name="silent" value="1" defaultChecked={one("silent") === "1"} /> Hide the timer</label>
            </div>
          </details>

          <div className="flex flex-wrap items-center gap-3 border-t hairline pt-4">
            <MatchCount key={String(skip)} />
            <button className="btn goal-btn ml-auto justify-center max-sm:w-full"><Play size={16} /> Start</button>
          </div>
        </form>
      </Card>
      <TextFilter n={c.bad} where="in this chapter" />
    </div>
  );
}

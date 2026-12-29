import { BookOpen, Check, ChevronRight, Play, Quote, Trophy } from "lucide-react";
import Link from "next/link";
import { tickStep } from "@/app/actions/goal";
import { Battery, Confetti, share, shortDay } from "@/components/goal";
import { SetSizeBar, StartButton } from "@/components/set-size";
import { TextFilter } from "@/components/text-filter";
import { Card, cx, fmt, HowTo, PageHeader, pct, Stat, SUBJECT_SHORT, SubjectDot } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";
import { addDays, daysBetween, GOAL_FROM, milestones, nextMonth, target, type HandStep } from "@/lib/goal";
import { booksFor } from "@/lib/goal-books";
import { goalOverview, methodToday, type GoalChapter } from "@/lib/goal-data";
import { lineFor } from "@/lib/goal-quotes";
import { dayStartHour } from "@/lib/questions";
import { masteryLevel } from "@/lib/stats";

export const metadata = { title: "Goal Tracker" };
const TONE = { green: "chip-green", yellow: "chip-yellow", red: "chip-red", muted: "" } as const;
const METHOD: { what: string; how: string; href?: string; hand?: HandStep }[] = [
  { what: "Revise first.", how: "Clear today’s questions in the Revision tab.", href: "/revision" },
  { what: "Solve new problems.", how: "Continue with the chapter marked “Do this now”.", href: "#chapters" },
  { what: "Write the learnings in your notes.", how: "They are in Up-solve Problems, where you marked them.", href: "/upsolve", hand: "write" },
  { what: "Revise your notes every day.", how: "Do not only add to them: read the old ones again.", hand: "reread" },
  { what: "Learn GS last.", how: "Then practise a few GS questions here.", href: "/goal?s=GA#GA", hand: "gs" },
];
const secs = (x: number | null) => (x == null ? "—" : `${Math.round(x)}s`);
const accTone = (a: number | null) => (a == null ? "text-faint" : a >= 0.75 ? "text-ok" : a >= 0.55 ? "text-warn" : "text-bad");

export default async function GoalPage({ searchParams }: { searchParams: Promise<{ s?: string; empty?: string }> }) {
  const user = await requireUser();
  const { s: opened, empty } = await searchParams;
  const s = settingsOf(user), o = await goalOverview(user.id, s);
  const { all, core, gs, today, end, daysLeft } = o;
  const method = await methodToday(user.id, s, core), allFive = method.count === METHOD.length;
  const line = lineFor(daysBetween("2026-12-28", today) + 1);
  const tried = all.chapters.filter((c) => c.att >= 10);
  const weakest = [...tried].sort((a, b) => a.accuracy! - b.accuracy!)[0], slowest = [...tried].sort((a, b) => b.avgSec! - a.avgSec!)[0];
  const won = all.chapters.filter((c) => c.finishedOn === today);
  const weekEnd = addDays(o.from.week, 7), monthEnd = nextMonth(today);
  const pace = end && today < end ? o.subjects.map((x) => ({
    ...x, wk: target(x.left, x.week, o.from.week, weekEnd, end), mo: target(x.left, x.month, o.from.month, monthEnd, end), path: milestones(x.chapters, today, end),
  })) : null;

  return (
    <div className="relative space-y-6">
      {(won.length > 0 || allFive) && <Confetti />}
      <PageHeader kicker={`CGL ${GOAL_FROM} to 2026`} title="Goal Tracker"
        subtitle={<>{fmt(all.total)} problems in {all.chapters.length} chapters{end ? <>, to finish by <b className="text-text">{shortDay(addDays(end, -1), { day: "numeric", month: "long", year: "numeric" })}</b></> : ""}. Older problems are in <Link href="/bonus" className="text-violet hover:underline">Bonus Problems</Link>.</>} />

      <section className="card relative overflow-hidden p-5">
        <div className="absolute inset-x-0 top-0 h-[3px] brand-bar" />
        <div className="flex gap-3">
          <Quote size={22} className="mt-1 shrink-0 text-violet" />
          <div>
            <p className="font-display text-xl font-semibold leading-snug">“{line.text}”</p>
            <p className="mt-1 text-xs text-muted">Darren Hardy, The Compound Effect, page {line.page}</p>
            <p className="mt-3 text-sm"><b className="text-ok">Today:</b> {line.nudge}</p>
          </div>
        </div>
      </section>

      <Card title={<span className="text-base">My winning method</span>} action={<span className={cx("chip", allFive && "chip-green")}>{method.count} / 5 done today</span>}>
        <ol className="space-y-2">
          {METHOD.map((m, i) => {
            const auto = i === 0 ? method.revise : i === 1 ? method.fresh : null;
            return <Step key={m.what} {...m} no={i + 1} done={auto ? auto.done : method.hand[m.hand!]} auto={auto} unit={i === 0 ? "revised" : "new problems (except GS)"} />;
          })}
        </ol>
        {allFive && <p className="mt-3 flex items-center gap-2 rounded-xl border-2 border-ok bg-ok/12 p-3 font-display font-bold text-ok"><Trophy size={20} className="shrink-0" /> All five done. Today is a win!</p>}
        <p className="mt-3 text-xs text-muted">Steps 1 and 2 tick themselves from what you solve. Tick 3, 4 and 5 yourself; press again to undo. The list starts fresh every day at {dayStartHour()} am.</p>
      </Card>

      {won.length > 0 && (
        <div className="flex items-center gap-3 rounded-2xl border-2 border-ok bg-ok/12 p-4"><Trophy size={26} className="shrink-0 text-ok" /><span><b className="font-display text-lg text-ok">Chapter completed today!</b><span className="block text-sm">{won.map((c) => c.name).join(", ")}</span></span></div>
      )}
      {empty && <div className="card border-warn/40 p-3 text-sm text-warn">Nothing is left to solve there.</div>}

      <Card title={<span className="text-base">My progress</span>}>
        <div className="flex flex-wrap items-end gap-x-4 gap-y-1">
          <span className="font-display text-4xl font-bold tabular-nums text-ok">{share(all.done, all.total)}</span>
          <span className="pb-1 text-sm text-muted"><b className="tabular-nums text-text">{fmt(all.done)}</b> of {fmt(all.total)} done · <b className="tabular-nums text-text">{fmt(all.left)}</b> left</span>
        </div>
        <Battery done={all.done} total={all.total} big className="mt-2" />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <Stat label="Needed / day (except GS)" value={core.need == null ? "—" : fmt(core.need)} sub={core.need == null ? <Link href="/settings" className="text-violet">set exam date</Link> : <>plus {fmt(gs.need ?? 0)} GS</>} />
          <Stat label="Done today (except GS)" value={fmt(core.today)} tone={core.need != null && core.today >= core.need ? "green" : undefined} sub={`plus ${fmt(gs.today)} GS`} />
          <Stat label="7-day average" value={fmt(Math.round(core.avg7))} tone={core.status === "Behind" ? "red" : core.status ? "green" : undefined} sub={<>except GS{core.status && <> · <b>{core.status}</b></>}</>} />
          <Stat label="Days left" value={daysLeft ?? "—"} sub={`then ${o.bufferDays} days to revise`} />
          <Stat label="At this speed" value={core.finishOn ? shortDay(core.finishOn, { month: "short", year: "numeric" }) : "—"} tone={core.finishOn && end ? (core.finishOn <= end ? "green" : "red") : undefined} sub="you finish (except GS)" />
          <Stat label="Accuracy" value={pct(all.accuracy)} sub={`${fmt(all.cor)} of ${fmt(all.att)} answers`} />
          <Stat label="Average time" value={secs(all.avgSec)} sub="per answer" />
          <Stat label="Chapters completed" value={`${all.finished} / ${all.chapters.length}`} tone={all.finished ? "green" : undefined} sub="all four subjects" />
          <Stat label="Weakest chapter" value={<span className="line-clamp-2 text-base leading-tight">{weakest?.name ?? "—"}</span>} sub={weakest ? `${pct(weakest.accuracy)} accuracy` : "after 10 answers"} />
          <Stat label="Slowest chapter" value={<span className="line-clamp-2 text-base leading-tight">{slowest?.name ?? "—"}</span>} sub={slowest ? `${secs(slowest.avgSec)} per answer` : "after 10 answers"} />
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[620px] text-sm">
            <thead><tr className="text-left text-xs text-muted">{["Subject", "Done", "Left", "Today", "This week", "Accuracy", "Avg time", "Chapters"].map((h) => <th key={h} className="py-1.5 pr-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line tabular-nums">
              {o.subjects.map((x) => (
                <tr key={x.code}>
                  <td className="py-2 pr-3 font-semibold"><SubjectDot code={x.code} /> {SUBJECT_SHORT[x.code]}</td>
                  <td className="pr-3">{fmt(x.done)} <span className="text-muted">({share(x.done, x.total)})</span></td><td className="pr-3">{fmt(x.left)}</td><td className="pr-3">{fmt(x.today)}</td><td className="pr-3">{fmt(x.week)}</td>
                  <td className={cx("pr-3 font-semibold", accTone(x.accuracy))}>{pct(x.accuracy)}</td><td className="pr-3">{secs(x.avgSec)}</td><td>{x.finished} / {x.chapters.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <section id="chapters" className="scroll-mt-20 space-y-3">
        <div><h2 className="font-display text-xl font-bold">Chapters</h2><p className="text-sm text-muted">Open a subject. The chapter asked most in CGL since 2022 comes first.</p></div>
        <SetSizeBar tab="goal" what="Start" />
        <TextFilter n={all.chapters.reduce((a, c) => a + c.bad, 0)} where="in the Goal Tracker" />
        {o.subjects.map((x) => {
          const now = x.chapters.find((c) => c.left);
          return (
            <details key={x.code} id={x.code} open={opened === x.code} className="card group/s scroll-mt-20 overflow-hidden">
              <summary className="flex cursor-pointer select-none list-none flex-wrap items-center gap-x-4 gap-y-2 p-4 hover:bg-panel-2/50 [&::-webkit-details-marker]:hidden">
                <ChevronRight size={18} className="shrink-0 text-muted transition-transform group-open/s:rotate-90" />
                <span className="flex w-28 items-center gap-2 font-display text-lg font-bold"><SubjectDot code={x.code} /> {SUBJECT_SHORT[x.code]}</span>
                <span className="min-w-40 flex-1 text-sm text-muted">{now ? <>Now: <b className="text-text">{now.name}</b></> : <b className="text-ok">All chapters completed ✓</b>}</span>
                <span className="text-sm tabular-nums text-muted">{fmt(x.done)} / {fmt(x.total)}</span>
                <span className="flex w-full items-center gap-3 sm:w-52"><Battery done={x.done} total={x.total} className="flex-1" /><b className="w-12 text-right tabular-nums">{share(x.done, x.total)}</b></span>
              </summary>
              <ol className="divide-y divide-line border-t hairline">{x.chapters.map((c, i) => <Chapter key={c.id} c={c} no={i + 1} now={c === now} />)}</ol>
            </details>
          );
        })}
      </section>

      <Card title={<span className="text-base">Ideal pace</span>}>
        {!pace ? <p className="text-sm text-muted">{end ? "The time for new problems is over. Revise until the exam." : <><Link href="/settings" className="text-violet">Set your exam date</Link> to see weekly and monthly targets.</>}</p> : (<>
          <p className="text-sm text-muted">All four subjects move together, so each one finishes on time and none waits until the end. A simple way: on most days do one of Maths or Reasoning, and English, then GS last. These targets change with what you really solve.</p>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            {pace.map((x) => (
              <div key={x.code} className="card-flat p-3.5">
                <div className="flex items-center gap-2 font-display font-bold"><SubjectDot code={x.code} /> {SUBJECT_SHORT[x.code]}</div>
                {([["This week", x.week, x.wk], [`In ${shortDay(today, { month: "long" })}`, x.month, x.mo]] as const).map(([l, n, t]) => (
                  <div key={l} className="mt-2.5">
                    <div className="flex items-baseline justify-between text-sm"><span className="text-muted">{l}</span><span className={cx("tabular-nums", n >= t && "text-ok")}><b>{fmt(n)}</b> / {fmt(t)}{n >= t && " ✓"}</span></div>
                    <Battery done={Math.min(n, t)} total={t || 1} className="mt-1" />
                  </div>
                ))}
              </div>
            ))}
          </div>
          <h3 className="mt-5 text-sm font-semibold">Where you should be at the end of each month</h3>
          <div className="mt-2 space-y-2">
            {pace[0].path.map((m, i) => (
              <details key={m.month} open={i === 0} className="card-flat px-3.5 py-2.5">
                <summary className="cursor-pointer select-none text-sm"><b>{shortDay(m.month, { month: "long", year: "numeric" })}</b> <span className="text-muted">· {fmt(pace.reduce((a, x) => a + x.path[i].n, 0))} problems{i === 0 && ", from today"}</span></summary>
                <ul className="mt-2 divide-y divide-line text-sm">
                  {pace.map((x) => { const p = x.path[i]; return (
                    <li key={x.code} className="grid gap-x-3 gap-y-0.5 py-2 sm:grid-cols-[7rem_5rem_1fr]">
                      <span className="font-semibold"><SubjectDot code={x.code} /> {SUBJECT_SHORT[x.code]}</span>
                      <span className="tabular-nums">{fmt(p.n)}</span>
                      <span className="text-muted">
                        {p.finished.length > 0 && <>Finish <b className="text-text">{p.finished.map((c) => c.name).join(", ")}</b>{p.next ? "; " : ""}</>}
                        {p.next ? <>{p.next.chapter.name} at {Math.floor(p.next.share * 100)}%</> : p.finished.length === 0 && "all done"}
                      </span>
                    </li>); })}
                </ul>
              </details>
            ))}
          </div>
        </>)}
      </Card>

      <HowTo items={[
        <><b>Done</b> means you tried the problem (right, wrong or unsolved) or retired it.</>,
        <><b>Needed / day</b> is what is left ÷ days left, worked out again every day. Solve more and it falls; miss days and it rises.</>,
        <>A chapter with no problem left turns green, is struck through and stays in its place.</>,
        <>Open “Patterns” under a chapter for each question type: its approach, shortcuts, traps and its own practice filters.</>,
      ]} />
    </div>
  );
}

/** One line of the daily method: counted steps show how far they are, hand-marked ones are a button. */
function Step({ no, what, how, href, hand, done, auto, unit }: { no: number; what: string; how: string; href?: string; hand?: HandStep; done: boolean; auto: { n: number; target: number | null } | null; unit: string }) {
  const mark = done ? <Check size={18} strokeWidth={3.5} /> : no;
  const text = cx(done && "text-ok line-through decoration-2");
  return (
    <li className={cx("flex items-start gap-3 rounded-xl px-2.5 py-2", done && "bg-ok/12")}>
      <span className={cx("grid h-7 w-7 shrink-0 place-items-center rounded-full font-display text-sm font-bold", done ? "goal-tick-on" : "bg-ok/20 text-ok")}>{mark}</span>
      <div className="min-w-0 flex-1 pt-0.5 text-[15px]">
        <b className={text}>{what}</b> <span className="text-muted">{how}</span>{href && <Link href={href} className="ml-1.5 whitespace-nowrap text-sm text-violet hover:underline">Open →</Link>}
        {auto && (auto.target == null ? <p className="mt-1 text-sm text-muted"><Link href="/settings" className="text-violet hover:underline">Set your exam date</Link> to get a daily number.</p>
          : auto.target === 0 ? <p className="mt-1 text-sm text-ok">Nothing is waiting today.</p>
          : <div className="mt-1.5 flex max-w-lg flex-wrap items-center gap-x-3 gap-y-1"><Battery done={Math.min(auto.n, auto.target)} total={auto.target} className="min-w-40 flex-1" /><span className={cx("text-sm tabular-nums", done ? "text-ok" : "text-muted")}><b className={done ? undefined : "text-text"}>{fmt(auto.n)}</b> / {fmt(auto.target)} {unit}</span></div>)}
      </div>
      {hand && (
        <form action={tickStep} className="shrink-0">
          <input type="hidden" name="step" value={hand} /><input type="hidden" name="on" value={done ? "0" : "1"} />
          <button className={cx("btn btn-sm", done ? "btn-ghost" : "goal-btn")} aria-pressed={done} aria-label={`${done ? "Undo" : "Mark done"}: ${what}`}>{done ? "Undo" : <><Check size={14} /> Mark done</>}</button>
        </form>
      )}
    </li>
  );
}

function Chapter({ c, no, now }: { c: GoalChapter; no: number; now: boolean }) {
  const over = !c.left, books = booksFor(c.s, c.slug);
  return (
    <li className={cx("px-4 py-3.5", over ? "bg-ok/12" : now && "bg-violet/10")}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className={cx("grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold", over ? "goal-tick-on" : "bg-panel-2 text-muted")}>{over ? <Check size={17} strokeWidth={3.5} /> : no}</span>
        <span className="min-w-44 flex-1">
          <span className={cx("text-[15px] font-semibold", over && "text-ok line-through decoration-2")}>{c.name}</span>
          {now && <span className="chip chip-violet ml-2">Do this now</span>}
          {over && <span className="chip chip-green ml-2">Completed ✓{c.finishedOn && ` ${shortDay(c.finishedOn)}`}</span>}
        </span>
        <span className="flex w-full items-center gap-3 sm:w-52"><Battery done={c.done} total={c.total} className="flex-1" /><b className="w-12 text-right tabular-nums">{share(c.done, c.total)}</b></span>
        {over ? <span className="w-20 max-sm:hidden" /> : <StartButton go={`mode=goal&track=${c.id}&goal=1&status=unattempted&back=${encodeURIComponent(`/goal?s=${c.s}`)}`} className={cx("btn btn-sm w-20 justify-center", now ? "goal-btn" : "btn-ghost")} title={`Start new ${c.name} problems`}><Play size={14} /> Start</StartButton>}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted sm:pl-11">
        <span><b className="tabular-nums text-text">{fmt(c.done)}</b> of <b className="tabular-nums text-text">{fmt(c.total)}</b> done</span>
        <span><b className="tabular-nums text-text">{fmt(c.left)}</b> left</span>
        <span>Accuracy <b className={cx("tabular-nums", accTone(c.accuracy))}>{pct(c.accuracy)}</b></span>
        <span>Avg time <b className="tabular-nums text-text">{secs(c.avgSec)}</b></span>
        {c.red + c.yellow + c.green > 0 && <span><b className="text-ok">{c.green}</b> strong, <b className="text-warn">{c.yellow}</b> improving, <b className="text-bad">{c.red}</b> weak</span>}
        <span>Asked {fmt(c.asked)} times since 2022</span>
        {c.bad > 0 && <span className="text-warn">{fmt(c.bad)} text unverified</span>}
        {books.length > 0 && <a href={`/api/theory-book/${c.s}#page=${books[0].from}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-violet hover:underline"><BookOpen size={13} /> Theory, page {books[0].from}</a>}
      </div>
      <details className="mt-2 sm:pl-11">
        <summary className="cursor-pointer select-none text-[13px] font-semibold text-violet">Patterns ({c.leaves.length})</summary>
        <ul className="mt-2 grid gap-2 lg:grid-cols-2">
          {c.leaves.map((p) => {
            const level = masteryLevel(p.done / p.total, p.accuracy, p.green / p.total, p.att), body = (<>
              <span className="flex items-start justify-between gap-2"><span className={cx("font-medium", !p.left && "text-ok line-through decoration-2")}>{p.name}</span><span className={cx("chip shrink-0", p.left ? TONE[level.tone] : "chip-green")}>{p.left ? level.label : "Completed ✓"}</span></span>
              <Battery done={p.done} total={p.total} className="mt-2" />
              <span className="mt-1.5 flex flex-wrap gap-x-3 text-xs text-muted"><span><b className="text-text">{fmt(p.done)}</b> / {fmt(p.total)} ({share(p.done, p.total)})</span><span>accuracy {pct(p.accuracy)}</span><span>avg {secs(p.avgSec)}</span><span>asked {fmt(p.asked)} since 2022</span>{p.bad > 0 && <span className="text-warn">{p.bad} unverified</span>}</span>
            </>);
            return <li key={p.id ?? "other"}>{p.slug ? <Link prefetch={false} href={`/patterns/${p.slug}`} className="card-flat card-hover block p-3 text-sm">{body}</Link> : <div className="card-flat p-3 text-sm">{body}</div>}</li>;
          })}
        </ul>
      </details>
    </li>
  );
}

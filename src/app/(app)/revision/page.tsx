import { CalendarClock, FastForward, Layers, RotateCcw, Sparkles, Waves, Zap } from "lucide-react";
import Link from "next/link";
import { pullAhead, smoothOverdue } from "@/app/actions/revision";
import { MultiSelect } from "@/components/multi-select";
import { CountInput } from "@/components/set-size";
import { TextFilter } from "@/components/text-filter";
import { Card, HowTo, PageHeader, SUBJECT_SHORT, SubjectDot, fmt } from "@/components/ui";
import { requireUser, settingsOf, SUBJECTS } from "@/lib/auth";
import { db } from "@/lib/db";
import { endOfToday, startOfToday } from "@/lib/questions";
import { sqlTextOk, TEXT_UNVERIFIED, textOk } from "@/lib/text-status";

export const metadata = { title: "Revision" };

export default async function RevisionPage({ searchParams }: { searchParams: Promise<{ smoothed?: string; days?: string; pushed?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const s = settingsOf(user);
  const sod = startOfToday();
  const eod = endOfToday();
  const live = { userId: user.id, suspended: false, retiredAt: null };
  const [bySubjectColor, forecast, cards, theory, speed, bank, retired, unverified] = await Promise.all([
    db.$queryRaw<{ code: string; color: string; overdue: boolean; n: bigint }[]>`
      SELECT s.code, qs.color, qs."dueAt" < ${sod} AS overdue, count(*) n FROM "QuestionState" qs JOIN "Question" q ON q.id=qs."questionId" JOIN "Subject" s ON s.id=q."subjectId"
      WHERE qs."userId"=${user.id} AND NOT qs.suspended AND qs."retiredAt" IS NULL AND qs."dueAt" <= ${eod} ${sqlTextOk(s.skipUnverified)} GROUP BY 1,2,3`,
    db.$queryRaw<{ day: string; n: bigint }[]>`
      SELECT to_char(("dueAt" AT TIME ZONE 'Asia/Kolkata')::date, 'YYYY-MM-DD') AS day, count(*) n FROM "QuestionState" qs JOIN "Question" q ON q.id=qs."questionId"
      WHERE "userId"=${user.id} AND NOT suspended AND "retiredAt" IS NULL AND "dueAt" > ${eod} AND "dueAt" < ${eod}::timestamptz + interval '14 days' ${sqlTextOk(s.skipUnverified)} GROUP BY 1 ORDER BY 1`,
    db.flashcard.count({ where: { userId: user.id, dueAt: { lte: eod } } }),
    db.theoryState.count({ where: { userId: user.id, dueAt: { lte: eod } } }),
    db.questionState.count({ where: { userId: user.id, needsSpeed: true, lastCorrect: true, question: textOk(s.skipUnverified) } }),
    db.questionState.count({ where: { userId: user.id, inBank: true } }),
    db.questionState.count({ where: { userId: user.id, retiredAt: { not: null } } }),
    db.questionState.count({ where: { ...live, dueAt: { lte: eod }, question: TEXT_UNVERIFIED } }),
  ]);
  const cnt = (f: (r: (typeof bySubjectColor)[number]) => boolean) => bySubjectColor.filter(f).reduce((a, r) => a + Number(r.n), 0);
  const today = cnt((r) => !r.overdue);
  const overdue = cnt((r) => r.overdue);
  const total = today + overdue;
  const subjects = SUBJECTS.map((code) => {
    const c = (f: (r: (typeof bySubjectColor)[number]) => boolean) => cnt((r) => r.code === code && f(r));
    return { code, red: c((r) => r.color === "red"), yellow: c((r) => r.color === "yellow"), other: c((r) => r.color !== "red" && r.color !== "yellow"), today: c((r) => !r.overdue), overdue: c((r) => r.overdue), total: c(() => true) };
  }).filter((x) => x.total > 0 || x.code !== "COMPUTER");
  const red = cnt((r) => r.color === "red");
  const ry = red + cnt((r) => r.color === "yellow");
  const ahead = forecast.reduce((a, f) => a + Number(f.n), 0);
  const maxF = Math.max(1, s.dailyRevisionCap, ...forecast.map((f) => Number(f.n)));
  const sweepSteps = (theory > 0 ? 1 : 0) + (cards > 0 ? 1 : 0) + (total > 0 ? 1 : 0);

  return (
    <div className="space-y-6">
      <PageHeader kicker="Spaced revision" title={`${fmt(today)} due today${overdue ? ` · ${fmt(overdue)} overdue` : ""}`}
        subtitle={<>Ladder: {s.intervals.join(" → ")} days, then every {s.intervals[s.intervals.length - 1]} days. Daily cap {s.dailyRevisionCap}.</>}
        actions={<div className="flex flex-wrap gap-2">
          {sweepSteps > 0 && <Link href="/revision/sweep" className="btn btn-violet"><Sparkles className="h-4 w-4" /> Daily sweep ({sweepSteps} steps)</Link>}
          {total > 0 && <Link href="/practice/start?mode=revision" prefetch={false} className="btn btn-primary"><RotateCcw className="h-4 w-4" /> Revise all {total}</Link>}
        </div>} />
      <HowTo items={[
        <>Every question you answer gets a place on the ladder <b>{s.intervals.join(" → ")}</b> days. A clean, quick, sure answer climbs one step. Right but slow, unsure or with a hint stays on the same step. Wrong, skipped or guessed goes back to tomorrow. After the top step it comes back every {s.intervals[s.intervals.length - 1]} days for ever.</>,
        <><b>Due today</b> and <b>Overdue</b> are counted separately. If the backlog is big, <b>Smooth backlog</b> spreads overdue items over the next 5–7 days without going over your daily cap (red first).</>,
        <>The launcher below starts a session with <b>exactly the number due</b>, or the count you choose, filtered by severity and subject. <b>Pull ahead</b> brings upcoming reviews into today.</>,
        <>In the player: <b>Retire</b> removes a question you have truly mastered; <b>Add to Up-solve</b> keeps a question in the Up-solve tab without changing its revision date; <b>Long method</b> sends it to the speed drill.</>,
        <><b>Daily sweep</b> chains Theory recall → Flashcards → Due PYQs in one go.</>,
      ]} />
      {sp.smoothed && <div className="card border-ok/40 p-3 text-sm text-ok">Spread {sp.smoothed} overdue reviews over today and the next {sp.days} days.</div>}
      {sp.pushed && <div className="card border-ok/40 p-3 text-sm text-ok">{sp.pushed} questions from the Error Notebook are due now.</div>}

      <TextFilter n={unverified} where="due now" />

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Card title="Start a revision session">
          <form action="/practice/start" className="space-y-3">
            <input type="hidden" name="mode" value="revision" />
            <div className="grid gap-3 sm:grid-cols-2">
              <label><span className="label">Which reviews</span><select name="scope" defaultValue="due" className="input">
                <option value="due">All due ({total})</option><option value="today">Due today only ({today})</option><option value="overdue">Overdue only ({overdue})</option><option value="ahead">Pull ahead: next 14 days ({ahead})</option>
              </select></label>
              <label><span className="label">Severity</span><select name="sev" defaultValue="all" className="input">
                <option value="all">All colours</option><option value="red">Red only ({red})</option><option value="ry">Red + yellow ({ry})</option>
              </select></label>
              <div><span className="label">Subjects</span><MultiSelect name="subject" placeholder="All subjects" options={SUBJECTS.map((c) => ({ value: c, label: SUBJECT_SHORT[c] }))} /></div>
              <label><span className="label">How many</span><CountInput tab="revision" className="input" /><span className="mt-1 block text-xs text-muted">Any number. Empty = exactly the number due.</span></label>
            </div>
            <button className="btn btn-primary"><RotateCcw size={15} /> Start</button>
          </form>
        </Card>
        <Card title="Backlog tools">
          <div className="space-y-3 text-sm">
            <form action={smoothOverdue} className="flex flex-wrap items-center gap-2">
              <Waves size={16} className="text-violet" /><span className="flex-1">Smooth {overdue} overdue over</span>
              <select name="days" defaultValue="6" className="input !w-auto !py-1">{[5, 6, 7].map((d) => <option key={d} value={d}>{d} days</option>)}</select>
              <button disabled={!overdue} className="btn btn-ghost btn-sm">Smooth</button>
            </form>
            <form action={pullAhead} className="flex flex-wrap items-center gap-2">
              <FastForward size={16} className="text-violet" /><span className="flex-1">Pull ahead from next 14 days ({ahead})</span>
              <input type="number" name="count" defaultValue={20} min={1} max={1000} className="input !w-20 !py-1" />
              <button disabled={!ahead} className="btn btn-ghost btn-sm">Pull</button>
            </form>
            <Link href="/practice/start?mode=speed" prefetch={false} className="flex items-center gap-2 hover:text-violet"><Zap className="h-4 w-4" /> Speed drill: correct but slow / long method <b className="ml-auto">{speed}</b></Link>
            <Link href="/flashcards/review" className="flex items-center gap-2 hover:text-violet"><Layers className="h-4 w-4" /> Flashcards due <b className="ml-auto">{cards}</b></Link>
            <Link href="/theory/review" className="flex items-center gap-2 hover:text-violet"><Sparkles className="h-4 w-4" /> Theory recall due <b className="ml-auto">{theory}</b></Link>
            <p className="text-xs text-muted"><Link href="/upsolve" className="text-violet hover:underline">{bank} in Up-solve</Link> · {retired} retired as mastered.</p>
          </div>
        </Card>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {subjects.map((x) => (
          <div key={x.code} className="card p-4">
            <div className="flex items-center gap-2 font-medium"><SubjectDot code={x.code} /> {SUBJECT_SHORT[x.code]}<span className="ml-auto text-2xl font-semibold">{x.total}</span></div>
            <div className="mt-1 text-xs text-muted">{x.today} today · <span className={x.overdue ? "text-bad" : ""}>{x.overdue} overdue</span></div>
            <div className="mt-2 flex flex-wrap gap-1 text-xs"><span className="chip chip-red">{x.red} red</span><span className="chip chip-yellow">{x.yellow} yellow</span><span className="chip chip-green">{x.other} other</span></div>
            {x.total > 0 && <div className="mt-3 grid grid-cols-2 gap-1">
              <Link href={`/practice/start?mode=revision&subject=${x.code}`} prefetch={false} className="btn btn-ghost btn-sm">All</Link>
              <Link href={`/practice/start?mode=revision&subject=${x.code}&sev=ry`} prefetch={false} className="btn btn-ghost btn-sm">Red+yellow</Link>
            </div>}
          </div>
        ))}
      </div>

      <Card title={<span className="flex items-center gap-2"><CalendarClock className="h-4 w-4" /> Revision load, next 14 days</span>}>
        {forecast.length === 0 ? <p className="text-sm text-muted">No upcoming reviews scheduled yet.</p> : (
          <div className="relative flex h-44 items-end gap-1.5">
            <div className="pointer-events-none absolute inset-x-0 border-t border-dashed border-bad/50" style={{ bottom: `${(s.dailyRevisionCap / maxF) * 100}%` }}><span className="absolute -top-4 right-0 text-[10px] text-bad">cap {s.dailyRevisionCap}</span></div>
            {forecast.map((f) => (
              <div key={String(f.day)} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${f.day}: ${Number(f.n)}`}>
                <span className="text-[10px] text-muted">{Number(f.n)}</span>
                <div className={`w-full rounded-t ${Number(f.n) > s.dailyRevisionCap ? "bg-bad/70" : "bg-violet/70"}`} style={{ height: `${(Number(f.n) / maxF) * 100}%` }} />
                <span className="text-[10px] text-faint">{f.day.slice(8, 10)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

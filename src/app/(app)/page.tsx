import { ArrowRight, Brain, Check, CircleAlert, Clock, Flame, Gauge, Layers, NotebookPen, Play, Repeat, Sparkles, Target, Timer, Zap } from "lucide-react";
import Link from "next/link";
import { settingsOf, requireUser, SUBJECTS } from "@/lib/auth";
import { ERROR_LABEL } from "@/lib/constants";
import { db } from "@/lib/db";
import { dailyMission } from "@/lib/insights";
import { backupStaleness } from "@/lib/backup";
import { readiness } from "@/lib/readiness";
import { bankStats, chapterStats, markLeaks, paceStats, patternStats, recentMistakes, studyTime, untouchedChapters, userProgress } from "@/lib/stats";
import { Bar, Card, Empty, fmt, HowTo, LinkBtn, MasteryBar, pct, Ring, Stat, SubjectDot, SUBJECT_SHORT } from "@/components/ui";
import { plain } from "@/lib/plain";

export const metadata = { title: "Command Centre" };

const KIND_ICON = { revision: Repeat, weak: CircleAlert, pattern: Layers, new: Target, cards: Brain, mock: Timer, speed: Zap, review: CircleAlert, errors: NotebookPen };

export default async function Dashboard() {
  const user = await requireUser();
  const s = settingsOf(user);
  const [bank, prog, time, mission, leaks, untouched, mistakes, chapters, patterns, mocks, pace, lastSession, openMock] = await Promise.all([
    bankStats(), userProgress(user.id, s.skipUnverified), studyTime(user.id, s), dailyMission(user), markLeaks(user.id, s.targetSecondsT2),
    untouchedChapters(user.id), recentMistakes(user.id), chapterStats(user.id), patternStats(user.id),
    db.mockAttempt.findMany({ where: { userId: user.id, submittedAt: { not: null } }, orderBy: { startedAt: "desc" }, take: 5 }),
    paceStats(user.id, s.examDate),
    db.practiceSession.findFirst({ where: { userId: user.id }, orderBy: { startedAt: "desc" } }),
    db.mockAttempt.findFirst({ where: { userId: user.id, submittedAt: null, deadlineAt: { gt: new Date(Date.now() - 60_000) } }, orderBy: { startedAt: "desc" } }),
  ]);
  const stale = await backupStaleness(user, s);
  const attempted = prog.subjects.reduce((a, x) => a + x.attempted, 0);
  const attempts = prog.subjects.reduce((a, x) => a + x.attempts, 0);
  const correct = prog.subjects.reduce((a, x) => a + x.correct, 0);
  const masteredPatterns = patterns.filter((p) => p.level.label === "Mastered").length;
  const coverage = bank.unique ? attempted / bank.unique : 0;
  const weak = chapters.filter((c) => c.attempts >= 10 && (c.accuracy ?? 1) < 0.65).sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0)).slice(0, 5);
  const examDays = s.examDate ? Math.ceil((new Date(s.examDate).getTime() - Date.now()) / 864e5) : null;
  const hour = new Date(Date.now() + 5.5 * 3600e3).getUTCHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const maxWeek = Math.max(60, ...time.week.map((w) => w.minutes));
  const missionDone = mission.reduce((a, m) => a + m.done, 0);
  const missionTarget = mission.reduce((a, m) => a + m.target, 0);
  const t2mocks = mocks.filter((m) => m.kind === "tier2" && m.maxScore);
  const ready = readiness({
    subjects: prog.subjects.map((x) => ({ code: x.code, attempts: x.attempts, correct: x.correct, avgSec: x.avgSec, targetSec: s.targetSecondsT2[x.code as keyof typeof s.targetSecondsT2] ?? 45, coverage: x.unique ? x.attempted / x.unique : 0 })),
    mockAvgPct: t2mocks.length ? t2mocks.reduce((a, m) => a + (m.score ?? 0) / (m.maxScore ?? 1), 0) / t2mocks.length : null,
    mockCount: t2mocks.length, studyDays14: time.days14, target: s.targetScore,
  });
  const resume = openMock ? { href: `/mocks/${openMock.id}`, label: `Resume mock: ${openMock.title}` }
    : lastSession && lastSession.position < lastSession.questionIds.length ? { href: `/practice/${lastSession.id}`, label: `Resume: ${lastSession.title} (${lastSession.position}/${lastSession.questionIds.length})` } : null;

  return (
    <div className="space-y-5">
      {/* hero */}
      <section className="card relative overflow-hidden p-5 md:p-6">
        <div className="absolute inset-x-0 top-0 h-[3px] brand-bar" />
        <div className="flex flex-wrap items-center gap-6">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet">{greet}{user.name ? `, ${user.name.split(" ")[0]}` : ""}</div>
            <h1 className="mt-1 font-display text-2xl font-bold md:text-3xl">
              {prog.dueToday > 0 ? <>Start with <span className="brand-text">{prog.dueToday} revisions</span>, then push new PYQs.</> : attempted === 0 ? <>Day one. <span className="brand-text">Every PYQ counts.</span></> : <>Revisions clear. <span className="brand-text">Time for new ground.</span></>}
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              Target: Tier-II {s.targetScore} / 390 · {examDays != null ? <b className="text-text">{examDays} days to exam</b> : <Link href="/settings" className="text-violet hover:underline">set your exam date</Link>}
              {" · "}today {(time.todayMin / 60).toFixed(1)} h of {(s.dailyMinutes / 60).toFixed(1)} h planned
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <LinkBtn href="/practice/start?mode=revision" variant="primary"><Repeat size={15} /> Revise now</LinkBtn>
              <LinkBtn href="/patterns"><Layers size={15} /> Patterns</LinkBtn>
              <LinkBtn href="/practice"><Target size={15} /> Practice</LinkBtn>
              <LinkBtn href="/mocks"><Timer size={15} /> Mock test</LinkBtn>
              {resume && <LinkBtn href={resume.href} variant="violet"><Play size={15} /> {resume.label.length > 48 ? `${resume.label.slice(0, 46)}…` : resume.label}</LinkBtn>}
            </div>
          </div>
          <div className="flex items-center gap-5">
            <Ring value={coverage} size={104} label={pct(coverage)} sub="PYQ coverage" />
            <Ring value={attempts ? correct / attempts : 0} size={104} label={attempts ? pct(correct / attempts) : "—"} sub="accuracy" />
            <Link href="/profile#readiness" title="Readiness estimate: see how it is calculated"><Ring value={ready.pct / 100} size={104} label={`${ready.pct}%`} sub="ASO readiness*" /></Link>
          </div>
        </div>
      </section>

      {stale.stale && (
        <div className="card flex flex-wrap items-center gap-2 border-warn/40 px-4 py-2.5 text-sm text-warn">
          <CircleAlert size={15} /> {stale.last ? `Last backup ${stale.days} day${stale.days === 1 ? "" : "s"} ago, ${stale.since} answers not backed up.` : "Your progress has never been backed up."}
          <a href="/api/backup" className="btn btn-sm ml-auto">Download backup</a><Link href="/settings?tab=backup" className="text-xs text-violet">Google Drive →</Link>
        </div>
      )}
      <HowTo title="How the Command Centre works" items={[
        <><b>Daily mission</b> lists today&apos;s work in priority order (revisions → red mistakes → speed → weak patterns → recall → patterns → new PYQs by subject quota → mock). Each line shows live progress, e.g. 4/15, and ticks itself off as you work anywhere in the app.</>,
        <><b>Where you&apos;re losing marks</b> shows only real leaks: negative marking, weak patterns, slow chapters, the most common mistake type. Chapters you have not started are listed separately.</>,
        <><b>Run-rate</b>: PYQs left ÷ (days to exam − 30-day revision buffer) gives the number of new PYQs needed per day, next to your 7-day average.</>,
        <><b>ASO readiness*</b> is an estimate from your accuracy, speed, coverage, mocks and consistency, not an official probability. Open it to see each part.</>,
      ]} />

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 xl:grid-cols-9">
        <Stat label="Unique PYQs" value={fmt(bank.unique)} sub={`${fmt(bank.total)} imported`} />
        <Stat label="Attempted" value={fmt(attempted)} sub={`${fmt(bank.unique - attempted)} untouched`} />
        <Stat label="Attempts" value={fmt(attempts)} sub={attempts ? `${pct(correct / attempts)} correct` : "none yet"} />
        <Stat label="Due today" value={fmt(prog.dueToday)} tone={prog.dueToday ? "violet" : undefined} sub={prog.overdue ? `${prog.overdue} overdue` : "none overdue"} />
        <Stat label="Needed / day" value={pace.required != null ? fmt(pace.required) : "—"} tone={pace.status === "Behind" ? "red" : pace.status === "Ahead" ? "green" : undefined}
          sub={pace.required != null ? <>7-day avg {pace.avg7} · <b>{pace.status}</b></> : <Link href="/settings" className="text-violet">set exam date</Link>} />
        <Stat label="Patterns" value={fmt(bank.patterns)} sub={`${masteredPatterns} mastered`} />
        <Stat label="Recall due" value={fmt(prog.cardsDue + prog.theoryDue)} sub="cards & formulas" />
        <Stat label="Streak" value={<span className="inline-flex items-center gap-1"><Flame size={18} className="text-crimson" />{time.streak}</span>} sub={`best ${time.best} days`} />
        <Stat label="This week" value={`${(time.weekMin / 60).toFixed(1)} h`} sub={`${(time.todayMin / 60).toFixed(1)} h today`} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        {/* daily mission */}
        <Card title={<span className="inline-flex items-center gap-2"><Sparkles size={15} className="text-violet" />Daily mission <span className="chip chip-violet">{missionDone}/{missionTarget} done</span></span>}
          action={<Link href="/planner" className="text-xs text-violet hover:underline">planner →</Link>}>
          {mission.length === 0 ? (
            <Empty title="Nothing queued">Import questions in the PDF Library to get your first mission.</Empty>
          ) : (
            <ol className="space-y-2">
              {mission.map((m, i) => {
                const Icon = KIND_ICON[m.kind];
                const done = m.target > 0 && m.done >= m.target;
                return (
                  <li key={m.key}>
                    <Link href={m.href} prefetch={false} className={`group flex items-center gap-3 rounded-xl border hairline px-3 py-2.5 transition-colors hover:border-line-2 hover:bg-panel-2 ${done ? "bg-ok/5 opacity-70" : "bg-panel-2/40"}`}>
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${done ? "bg-ok/20 text-ok" : "bg-panel text-violet"}`}>{done ? <Check size={16} /> : <Icon size={16} />}</span>
                      <span className="min-w-0 flex-1">
                        <span className={`block text-sm font-semibold ${done ? "line-through" : ""}`}><span className="mr-1.5 text-faint">{i + 1}.</span>{m.title}</span>
                        <span className="block truncate text-xs text-muted">{m.detail}</span>
                        <Bar value={m.done} max={Math.max(1, m.target)} tone={done ? "green" : "brand"} className="mt-1.5" h={3} />
                      </span>
                      <span className="shrink-0 text-xs font-semibold tabular-nums text-muted">{m.done}/{m.target}</span>
                      <ArrowRight size={16} className="text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-text" />
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
        </Card>

        {/* subject progress */}
        <Card title="Subject progress" action={<Link href="/analytics" className="text-xs text-violet hover:underline">analytics →</Link>}>
          <div className="space-y-3.5">
            {prog.subjects.filter((x) => SUBJECTS.includes(x.code as never)).map((x) => (
              <div key={x.code}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-semibold"><SubjectDot code={x.code} />{SUBJECT_SHORT[x.code]}</span>
                  <span className="text-xs text-muted tabular-nums">
                    {fmt(x.attempted)}/{fmt(x.unique)} · {x.accuracy == null ? "—" : pct(x.accuracy)} · {x.avgSec ? `${Math.round(x.avgSec)}s` : "—"}
                  </span>
                </div>
                <MasteryBar red={x.red} yellow={x.yellow} green={x.green} total={Math.max(x.unique, 1)} />
                {x.unique === 0 && <div className="mt-1 text-[11px] text-warn">No questions imported yet.</div>}
              </div>
            ))}
          </div>
          <div className="mt-4 border-t hairline pt-3">
            <div className="mb-2 flex items-center justify-between text-xs text-muted"><span className="inline-flex items-center gap-1"><Clock size={12} />Study hours · last 7 days</span><span>{(time.weekMin / 60).toFixed(1)} h</span></div>
            <div className="flex h-16 items-end gap-1.5">
              {time.week.map((w) => (
                <div key={w.day} className="flex flex-1 flex-col items-center gap-1">
                  <div className="w-full rounded-t-md brand-bar opacity-90" style={{ height: `${Math.max(3, (w.minutes / maxWeek) * 52)}px` }} title={`${w.day}: ${(w.minutes / 60).toFixed(1)} h`} />
                  <span className="text-[9.5px] text-faint">{new Date(w.day).toLocaleDateString("en-IN", { timeZone: "UTC", weekday: "narrow" })}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-4">
        <Card title="Where you're losing marks">
          {leaks.length === 0 ? <p className="text-sm text-muted">No leaks detected yet. They appear once you have enough attempts (5+ per pattern, 15+ per chapter).</p> : (
            <ul className="space-y-2 text-sm">
              {leaks.map((r, i) => (
                <li key={i} className="flex gap-2">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${r.tone === "red" ? "bg-bad" : "bg-warn"}`} />
                  <Link prefetch={false} href={r.href} className="text-muted hover:text-text">{r.text}</Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Not started / gone cold">
          {untouched.fresh.length + untouched.stale.length === 0 ? <p className="text-sm text-muted">Every big chapter has been started.</p> : (
            <ul className="space-y-2 text-sm">
              {untouched.fresh.map((c) => <li key={c.id}><Link prefetch={false} href={`/practice/start?mode=chapter&chapter=${c.id}&limit=20`} className="flex justify-between gap-2 hover:text-violet"><span className="truncate"><SubjectDot code={c.subject} /> {c.name}</span><span className="text-xs text-muted">{c.total} PYQs, none tried</span></Link></li>)}
              {untouched.stale.map((c) => <li key={c.id}><Link prefetch={false} href={`/practice/start?mode=chapter&chapter=${c.id}&limit=10`} className="flex justify-between gap-2 hover:text-violet"><span className="truncate"><SubjectDot code={c.subject} /> {c.name}</span><span className="text-xs text-muted">{Math.floor((Date.now() - new Date(c.last!).getTime()) / 864e5)} days ago</span></Link></li>)}
            </ul>
          )}
        </Card>
        <Card title="Recent mistakes" action={<Link href="/errors" className="text-xs text-violet hover:underline">error notebook →</Link>}>
          {mistakes.length === 0 ? <p className="text-sm text-muted">No open mistakes.</p> : (
            <ul className="space-y-2.5">
              {mistakes.map((m) => (
                <li key={m.id} className="text-sm">
                  <div className="flex gap-2">
                    <SubjectDot code={m.question.subject.code} className="mt-1.5" />
                    <span className="line-clamp-2 text-muted">{plain(m.question.text)}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1 pl-4 text-[11px]">
                    <span className={`chip !py-0 ${m.severity === "red" ? "chip-red" : "chip-yellow"}`}>{m.severity}{m.wrongCount > 1 ? ` ×${m.wrongCount}` : ""}</span>
                    <Link prefetch={false} href={`/practice/start?mode=single&q=${m.question.id}`} className="chip !py-0 hover:chip-violet">Re-attempt</Link>
                    <Link href={`/questions/${m.question.id}`} className="chip !py-0 hover:chip-violet">Review</Link>
                    <Link href={`/errors?qid=${m.question.id}`} className={`chip !py-0 ${m.category === "UNTAGGED" ? "chip-yellow" : ""}`}>{m.category === "UNTAGGED" ? "Tag reason" : ERROR_LABEL[m.category]}</Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Weak chapters & mocks">
          {weak.length === 0 ? <p className="mb-3 text-sm text-muted">No weak chapter yet (needs ≥10 attempts per chapter).</p> : (
            <ul className="mb-3 space-y-2">
              {weak.map((c) => (
                <li key={c.id}>
                  <Link prefetch={false} href={`/practice/start?mode=chapter&chapter=${c.id}&status=red`} className="block text-sm">
                    <div className="flex justify-between"><span className="truncate">{c.name}</span><span className="text-bad tabular-nums">{pct(c.accuracy)}</span></div>
                    <Bar value={c.accuracy ?? 0} tone="red" className="mt-1" h={4} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="border-t hairline pt-3">
            <div className="mb-1.5 text-xs font-semibold text-muted">Last mocks (raw score, not SSC-normalised)</div>
            {mocks.length === 0 ? <p className="text-sm text-muted">No mocks yet.</p> : (
              <ul className="space-y-1 text-sm">
                {mocks.map((m) => (
                  <li key={m.id} className="flex justify-between"><Link className="truncate hover:text-violet" href={`/mocks/${m.id}/result`}>{m.title}</Link><span className="tabular-nums text-muted">{m.score}/{m.maxScore}</span></li>
                ))}
              </ul>
            )}
          </div>
        </Card>
      </div>

      {/* data integrity */}
      <Card title="Question-bank integrity" action={<span className="text-xs text-muted">Unresolved and keyless questions are never served in practice, revision or the mission.</span>}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
          <Link href="/practice?verification=verified#questions"><Stat label="With answer key" value={fmt(bank.answered)} sub={pct(bank.total ? bank.answered / bank.total : 0)} /></Link>
          <Link href="/practice?verification=verified#questions"><Stat label="Key confirmed" value={fmt(bank.answerConfirmed)} sub="verified status" tone="green" /></Link>
          <Stat label="With solution" value={fmt(bank.solved)} sub={pct(bank.total ? bank.solved / bank.total : 0)} />
          <Link href="/review?tab=solution_missing" className="hover:opacity-90"><Stat label="Missing solution" value={fmt(bank.total - bank.solved)} tone={bank.total - bank.solved ? "yellow" : undefined} sub="open queue →" /></Link>
          <Link href="/review?tab=needs_review" className="hover:opacity-90"><Stat label="Needs review" value={fmt(bank.review)} tone={bank.review ? "yellow" : undefined} sub="open queue →" /></Link>
          <Link href="/review?tab=unresolved" className="hover:opacity-90"><Stat label="Unresolved" value={fmt(bank.unresolved)} tone={bank.unresolved ? "red" : undefined} sub="open queue →" /></Link>
        </div>
      </Card>
      <p className="text-[11px] text-faint"><Gauge size={11} className="inline" /> *ASO readiness is an estimate from your own data (projected Tier-II score {ready.projected}/390 vs target {s.targetScore}); it ignores normalisation, cut-offs and post preferences.{!ready.enoughData && " Fewer than 200 attempts so far: treat it as rough."}</p>
    </div>
  );
}

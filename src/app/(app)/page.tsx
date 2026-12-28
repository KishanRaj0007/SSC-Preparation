import { CircleAlert, Flame, Goal, Gauge, Play, Repeat, Target, Timer } from "lucide-react";
import Link from "next/link";
import { settingsOf, requireUser } from "@/lib/auth";
import { ERROR_LABEL } from "@/lib/constants";
import { db } from "@/lib/db";
import { backupStaleness } from "@/lib/backup";
import { sessionCounts } from "@/lib/practice-progress";
import { addDays, GOAL_FROM } from "@/lib/goal";
import { goalOverview } from "@/lib/goal-data";
import { readiness } from "@/lib/readiness";
import { bankStats, chapterStats, markLeaks, patternStats, recentMistakes, studyTime, untouchedChapters, userProgress } from "@/lib/stats";
import { Bar, Card, fmt, HowTo, LinkBtn, pct, Ring, Stat, SUBJECT_SHORT, SubjectDot } from "@/components/ui";
import { Battery, share, shortDay } from "@/components/goal";
import { DailySolved, StudyTile, SubjectTile } from "@/components/subject-progress";
import { plain } from "@/lib/plain";
import { startOfToday } from "@/lib/questions";

export const metadata = { title: "Command Centre" };

export default async function Dashboard() {
  const user = await requireUser();
  const s = settingsOf(user);
  const [bank, prog, time, leaks, untouched, mistakes, chapters, patterns, mocks, goal, again, lastSession, openMock] = await Promise.all([
    bankStats(), userProgress(user.id, s.skipUnverified), studyTime(user.id, s), markLeaks(user.id, s.targetSecondsT2),
    untouchedChapters(user.id), recentMistakes(user.id), chapterStats(user.id), patternStats(user.id),
    db.mockAttempt.findMany({ where: { userId: user.id, submittedAt: { not: null } }, orderBy: { startedAt: "desc" }, take: 5 }),
    goalOverview(user.id, s), db.attempt.count({ where: { userId: user.id, attemptNo: { gt: 1 }, createdAt: { gte: startOfToday() } } }),
    db.practiceSession.findFirst({ where: { userId: user.id }, orderBy: { startedAt: "desc" } }),
    db.mockAttempt.findFirst({ where: { userId: user.id, submittedAt: null, deadlineAt: { gt: new Date(Date.now() - 60_000) } }, orderBy: { startedAt: "desc" } }),
  ]);
  const stale = await backupStaleness(user, s);
  const { all, core, gs } = goal;
  const fresh = all.chapters.filter((c) => !c.done && c.total >= 20).slice(0, 5); // most asked first
  const open = lastSession && (await sessionCounts(user.id, [lastSession], s.skipUnverified)).get(lastSession.id);
  const attempted = prog.subjects.reduce((a, x) => a + x.attempted, 0);
  const attempts = prog.subjects.reduce((a, x) => a + x.attempts, 0);
  const correct = prog.subjects.reduce((a, x) => a + x.correct, 0);
  const masteredPatterns = patterns.filter((p) => p.level.label === "Mastered").length;
  const weak = chapters.filter((c) => c.attempts >= 10 && (c.accuracy ?? 1) < 0.65).sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0)).slice(0, 5);
  const examDays = s.examDate ? Math.ceil((new Date(s.examDate).getTime() - Date.now()) / 864e5) : null;
  const hour = new Date(Date.now() + 5.5 * 3600e3).getUTCHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const t2mocks = mocks.filter((m) => m.kind === "tier2" && m.maxScore);
  const ready = readiness({
    subjects: prog.subjects.map((x) => ({ code: x.code, attempts: x.attempts, correct: x.correct, avgSec: x.avgSec, targetSec: s.targetSecondsT2[x.code as keyof typeof s.targetSecondsT2] ?? 45, coverage: x.unique ? x.attempted / x.unique : 0 })),
    mockAvgPct: t2mocks.length ? t2mocks.reduce((a, m) => a + (m.score ?? 0) / (m.maxScore ?? 1), 0) / t2mocks.length : null,
    mockCount: t2mocks.length, studyDays14: time.days14, target: s.targetScore,
  });
  const resume = openMock ? { href: `/mocks/${openMock.id}`, label: `Resume mock: ${openMock.title}` }
    : lastSession && open?.left ? { href: `/practice/${lastSession.id}`, label: `Resume (${open.answered}/${open.answered + open.left} done): ${lastSession.title}` } : null;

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
              <LinkBtn href="/goal"><Goal size={15} /> Goal Tracker</LinkBtn>
              <LinkBtn href="/practice"><Target size={15} /> Practice</LinkBtn>
              <LinkBtn href="/mocks"><Timer size={15} /> Mock test</LinkBtn>
              {resume && <LinkBtn href={resume.href} variant="violet"><Play size={15} /> {resume.label.length > 48 ? `${resume.label.slice(0, 46)}…` : resume.label}</LinkBtn>}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
            <Ring value={all.total ? all.done / all.total : 0} size={104} label={share(all.done, all.total)} sub="goal done" />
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
        <><b>Where you&apos;re losing marks</b> shows only real leaks: negative marking, weak patterns, slow chapters, the most common mistake type. Chapters you have not started are listed separately.</>,
        <><b>Needed / day (except GS)</b>: Maths, Reasoning and English problems left from {GOAL_FROM} to 2026 ÷ days left before the {goal.bufferDays}-day revision time. It is worked out again every day from what you solve; GS is shown beside it. <b>Attempted today</b> and the average count the same problems, so you can compare. Problems before {GOAL_FROM} are bonus and are not counted.</>,
        <><b>ASO readiness*</b> is an estimate from your accuracy, speed, coverage, mocks and consistency, not an official probability. Open it to see each part.</>,
      ]} />

      <section className="card p-4 md:p-5">
        <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
          <div className="min-w-56 flex-1">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Goal size={20} className="text-violet" /> My goal</h2>
            <p className="mt-0.5 text-sm text-muted">Solve all <b className="text-text">{fmt(all.total)}</b> CGL problems from {GOAL_FROM} to 2026{goal.end && <> by <b className="text-text">{shortDay(addDays(goal.end, -1), { day: "numeric", month: "long", year: "numeric" })}</b>, then revise for {goal.bufferDays} days</>}.</p>
          </div>
          <Link href="/goal" className="btn goal-btn">Open Goal Tracker</Link>
        </div>
        <div className="mt-3 flex items-center gap-3"><Battery done={all.done} total={all.total} big className="flex-1" /><b className="font-display text-2xl tabular-nums text-ok">{share(all.done, all.total)}</b></div>
        <div className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2 xl:grid-cols-4">
          {goal.subjects.map((x) => { const now = x.chapters.find((c) => c.left); return (
            <Link key={x.code} href={`/goal?s=${x.code}#${x.code}`} className="block text-sm hover:text-violet">
              <span className="flex items-baseline gap-2"><SubjectDot code={x.code} /><b>{SUBJECT_SHORT[x.code]}</b><span className="ml-auto tabular-nums text-muted">{fmt(x.done)} / {fmt(x.total)}</span></span>
              <Battery done={x.done} total={x.total} className="mt-1.5" />
              <span className="mt-1 block truncate text-xs text-muted">{now ? <>Now: {now.name}</> : "All chapters completed ✓"}</span>
            </Link>); })}
        </div>
      </section>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Stat label={`Goal: ${GOAL_FROM} to 2026`} value={fmt(all.total)} sub="problems, all four subjects" />
        <Stat label="Done" value={fmt(all.done)} sub={`${fmt(all.left)} left`} />
        <Stat label="Days left" value={goal.daysLeft ?? "—"} sub={goal.daysLeft != null ? `then ${goal.bufferDays} days to revise` : <Link href="/settings" className="text-violet">set exam date</Link>} />
        <Stat label="Attempted today (except GS)" value={fmt(core.today)} tone={core.need != null && core.today >= core.need ? "green" : undefined} sub={<>plus {fmt(gs.today)} GS{again > 0 && ` · +${again} again`}</>} />
        <Stat label="Needed / day (except GS)" value={core.need != null ? fmt(core.need) : "—"} tone={core.status === "Behind" ? "red" : core.status === "Ahead" ? "green" : undefined}
          sub={core.need != null ? <>plus {fmt(gs.need ?? 0)} GS · 7-day avg {Math.round(core.avg7)} · <b>{core.status}</b></> : <Link href="/settings" className="text-violet">set exam date</Link>} />
        <Stat label="Revision due today" value={fmt(prog.dueToday)} tone={prog.dueToday ? "violet" : undefined} sub={prog.overdue ? `${prog.overdue} overdue` : "none overdue"} />
        <Stat label="Patterns" value={fmt(bank.patterns)} sub={`${masteredPatterns} mastered`} />
        <Stat label="Recall due" value={fmt(prog.cardsDue + prog.theoryDue)} sub="cards & formulas" />
        <Stat label="Streak" value={<span className="inline-flex items-center gap-1"><Flame size={18} className="text-crimson" />{time.streak}</span>} sub={`best ${time.best} days`} />
        <Stat label="This week" value={`${(time.weekMin / 60).toFixed(1)} h`} sub={`${(time.todayMin / 60).toFixed(1)} h today`} />
      </div>

      <DailySolved d={goal.daily} needed={core.need} />

      {/* subject progress */}
      <Card title={<span className="text-base">Subject progress ({GOAL_FROM} to 2026)</span>} action={<Link href="/analytics" className="text-sm text-violet hover:underline">analytics →</Link>}>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {[...goal.subjects, { ...goal.computer, code: "COMPUTER" as const }].map((x) => (
            <SubjectTile key={x.code} x={x} href={x.code === "COMPUTER" ? "/practice?subject=COMPUTER" : `/goal?s=${x.code}#${x.code}`} targetSec={s.targetSecondsT2[x.code] ?? 45} />
          ))}
          <StudyTile week={time.week} weekMin={time.weekMin} />
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-4">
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
          {fresh.length + untouched.stale.length === 0 ? <p className="text-sm text-muted">Every big chapter has been started.</p> : (
            <ul className="space-y-2 text-sm">
              {fresh.map((c) => <li key={c.id}><Link href={`/goal?s=${c.s}#${c.s}`} className="flex justify-between gap-2 hover:text-violet"><span className="truncate"><SubjectDot code={c.s} /> {c.name}</span><span className="text-xs text-muted">{fmt(c.total)} problems, none tried</span></Link></li>)}
              {untouched.stale.map((c) => <li key={c.id}><Link prefetch={false} href={`/practice/start?mode=chapter&chapter=${c.id}`} className="flex justify-between gap-2 hover:text-violet"><span className="truncate"><SubjectDot code={c.subject} /> {c.name}</span><span className="text-xs text-muted">{Math.floor((Date.now() - new Date(c.last!).getTime()) / 864e5)} days ago</span></Link></li>)}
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
      <Card title="Question-bank integrity" action={<span className="text-xs text-muted">Unresolved and keyless questions are never served in practice or revision.</span>}>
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

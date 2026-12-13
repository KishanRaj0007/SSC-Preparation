import { ArrowRight, Brain, CircleAlert, Clock, Flame, Layers, Repeat, Sparkles, Target, Timer, Zap } from "lucide-react";
import Link from "next/link";
import { settingsOf, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { dailyMission, recommendations } from "@/lib/insights";
import { bankStats, chapterStats, patternStats, recentMistakes, studyTime, userProgress } from "@/lib/stats";
import { Bar, Card, Empty, fmt, LinkBtn, MasteryBar, pct, Ring, Stat, SubjectDot, SUBJECT_SHORT } from "@/components/ui";
import { plain } from "@/lib/plain";

export const metadata = { title: "Command Centre" };

const KIND_ICON = { revision: Repeat, weak: CircleAlert, pattern: Layers, new: Target, cards: Brain, mock: Timer, speed: Zap, review: CircleAlert };

export default async function Dashboard() {
  const user = await requireUser();
  const s = settingsOf(user);
  const [bank, prog, time, mission, recs, mistakes, chapters, patterns, mocks] = await Promise.all([
    bankStats(), userProgress(user.id), studyTime(user.id), dailyMission(user), recommendations(user.id),
    recentMistakes(user.id), chapterStats(user.id), patternStats(user.id),
    db.mockAttempt.findMany({ where: { userId: user.id, submittedAt: { not: null } }, orderBy: { startedAt: "desc" }, take: 5 }),
  ]);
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
              Target: Tier-II ≈ 340 / 390 · {examDays != null ? <b className="text-text">{examDays} days to exam</b> : <Link href="/settings" className="text-violet hover:underline">set your exam date</Link>}
              {" · "}today {time.todayMin} min of {s.dailyMinutes} planned
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <LinkBtn href="/practice/start?mode=revision" variant="primary"><Repeat size={15} /> Revise now</LinkBtn>
              <LinkBtn href="/practice"><Target size={15} /> Practice</LinkBtn>
              <LinkBtn href="/mocks"><Timer size={15} /> Mock test</LinkBtn>
            </div>
          </div>
          <div className="flex items-center gap-5">
            <Ring value={coverage} size={104} label={pct(coverage)} sub="PYQ coverage" />
            <Ring value={attempts ? correct / attempts : 0} size={104} label={attempts ? pct(correct / attempts) : "—"} sub="accuracy" />
          </div>
        </div>
      </section>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
        <Stat label="Unique PYQs" value={fmt(bank.unique)} sub={`${fmt(bank.total)} imported`} />
        <Stat label="Attempted" value={fmt(attempted)} sub={`${fmt(bank.unique - attempted)} untouched`} />
        <Stat label="Attempts" value={fmt(attempts)} sub={attempts ? `${pct(correct / attempts)} correct` : "none yet"} />
        <Stat label="Due today" value={fmt(prog.dueToday)} tone={prog.dueToday ? "violet" : undefined} sub={prog.overdue ? `${prog.overdue} overdue` : "none overdue"} />
        <Stat label="Patterns" value={fmt(bank.patterns)} sub={`${masteredPatterns} mastered`} />
        <Stat label="Recall due" value={fmt(prog.cardsDue + prog.theoryDue)} sub="cards & formulas" />
        <Stat label="Streak" value={<span className="inline-flex items-center gap-1"><Flame size={18} className="text-crimson" />{time.streak}</span>} sub="days ≥ 5 min" />
        <Stat label="This week" value={`${Math.round(time.weekMin / 6) / 10}h`} sub={`${time.todayMin} min today`} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        {/* daily mission */}
        <Card title={<span className="inline-flex items-center gap-2"><Sparkles size={15} className="text-violet" />Daily mission</span>} action={<span className="text-xs text-faint">revisions → weak → patterns → new</span>}>
          {mission.length === 0 ? (
            <Empty title="Nothing queued">Import questions in the PDF Library to get your first mission.</Empty>
          ) : (
            <ol className="space-y-2">
              {mission.map((m, i) => {
                const Icon = KIND_ICON[m.kind];
                return (
                  <li key={m.key}>
                    <Link href={m.href} className="group flex items-center gap-3 rounded-xl border hairline bg-panel-2/40 px-3 py-2.5 transition-colors hover:border-line-2 hover:bg-panel-2">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-panel text-violet"><Icon size={16} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold"><span className="mr-1.5 text-faint">{i + 1}.</span>{m.title}</span>
                        <span className="block truncate text-xs text-muted">{m.detail}</span>
                      </span>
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
            {prog.subjects.map((x) => (
              <div key={x.code}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-semibold"><SubjectDot code={x.code} />{SUBJECT_SHORT[x.code]}</span>
                  <span className="text-xs text-muted tabular-nums">
                    {fmt(x.attempted)}/{fmt(x.unique)} · {x.accuracy == null ? "—" : pct(x.accuracy)} · {x.avgSec ? `${Math.round(x.avgSec)}s` : "—"}
                  </span>
                </div>
                <MasteryBar red={x.red} yellow={x.yellow} green={x.green} total={Math.max(x.unique, 1)} />
                {x.unique === 0 && <div className="mt-1 text-[11px] text-warn">No questions imported yet — scanned book awaiting OCR/verification.</div>}
              </div>
            ))}
          </div>
          <div className="mt-4 border-t hairline pt-3">
            <div className="mb-2 flex items-center justify-between text-xs text-muted"><span className="inline-flex items-center gap-1"><Clock size={12} />Study minutes · last 7 days</span><span>{time.weekMin} min</span></div>
            <div className="flex h-16 items-end gap-1.5">
              {time.week.map((w) => (
                <div key={w.day} className="flex flex-1 flex-col items-center gap-1">
                  <div className="w-full rounded-t-md brand-bar opacity-90" style={{ height: `${Math.max(3, (w.minutes / maxWeek) * 52)}px` }} title={`${w.day}: ${w.minutes} min`} />
                  <span className="text-[9.5px] text-faint">{new Date(w.day).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "narrow" })}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card title="Where you're losing marks">
          <ul className="space-y-2 text-sm">
            {recs.slice(0, 5).map((r, i) => (
              <li key={i} className="flex gap-2">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${r.tone === "red" ? "bg-bad" : r.tone === "yellow" ? "bg-warn" : r.tone === "green" ? "bg-ok" : "bg-info"}`} />
                <span className="text-muted">{r.href ? <Link href={r.href} className="hover:text-text">{r.text}</Link> : r.text}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Recent mistakes" action={<Link href="/errors" className="text-xs text-violet hover:underline">error notebook →</Link>}>
          {mistakes.length === 0 ? <p className="text-sm text-muted">No mistakes recorded yet.</p> : (
            <ul className="space-y-2">
              {mistakes.map((m) => (
                <li key={m.id}>
                  <Link href={`/questions/${m.question.id}`} className="flex gap-2 text-sm hover:text-text">
                    <SubjectDot code={m.question.subject.code} className="mt-1.5" />
                    <span className="line-clamp-2 text-muted">{plain(m.question.text)}</span>
                  </Link>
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
                  <Link href={`/practice/start?mode=chapter&chapter=${c.id}&status=red`} className="block text-sm">
                    <div className="flex justify-between"><span className="truncate">{c.name}</span><span className="text-bad tabular-nums">{pct(c.accuracy)}</span></div>
                    <Bar value={c.accuracy ?? 0} tone="red" className="mt-1" h={4} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="border-t hairline pt-3">
            <div className="mb-1.5 text-xs font-semibold text-muted">Last mocks (raw score — not SSC-normalised)</div>
            {mocks.length === 0 ? <p className="text-sm text-muted">No mocks yet.</p> : (
              <ul className="space-y-1 text-sm">
                {mocks.map((m) => (
                  <li key={m.id} className="flex justify-between"><Link className="truncate hover:text-violet" href={`/mocks/${m.id}`}>{m.title}</Link><span className="tabular-nums text-muted">{m.score}/{m.maxScore}</span></li>
                ))}
              </ul>
            )}
          </div>
        </Card>
      </div>

      {/* data integrity */}
      <Card title="Question-bank integrity" action={<Link href="/review" className="text-xs text-violet hover:underline">verification queue →</Link>}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
          <Stat label="With answer key" value={fmt(bank.answered)} sub={pct(bank.total ? bank.answered / bank.total : 0)} />
          <Stat label="Key confirmed" value={fmt(bank.answerConfirmed)} sub="verified status" tone="green" />
          <Stat label="With solution" value={fmt(bank.solved)} sub={pct(bank.total ? bank.solved / bank.total : 0)} />
          <Stat label="Missing solution" value={fmt(bank.total - bank.solved)} tone={bank.total - bank.solved ? "yellow" : undefined} />
          <Stat label="Needs review" value={fmt(bank.review)} tone={bank.review ? "yellow" : undefined} />
          <Stat label="Unresolved" value={fmt(bank.unresolved)} tone={bank.unresolved ? "red" : undefined} />
        </div>
      </Card>
    </div>
  );
}

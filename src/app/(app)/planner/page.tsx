import { ArrowRightLeft, CalendarPlus, Check, Repeat, Sparkles, Trash2 } from "lucide-react";
import Link from "next/link";
import { addRoutine, addTrackedTask, autoFillWeek, deleteLog, deleteRoutine, logHours, savePlanHours, setDayType, toggleRoutine } from "@/app/actions/planner";
import { addTask, carryOver, deleteTask, missionToPlan, toggleTask } from "@/app/actions/study";
import { Bar, Card, HowTo, PageHeader, SUBJECT_SHORT, SubjectDot } from "@/components/ui";
import { requireUser, settingsOf, SUBJECTS } from "@/lib/auth";
import { db } from "@/lib/db";
import { revisionForecast, taskProgress } from "@/lib/plan";
import { dayKey } from "@/lib/practice";
import { daysBetween } from "@/lib/goal";
import { goalOverview } from "@/lib/goal-data";
import { studyTime } from "@/lib/stats";

export const metadata = { title: "Planner" };

const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_TYPES = [["", "Normal day"], ["revision", "Revision-only day"], ["mock", "Mock-only day"], ["rest", "Rest day"]] as const;
const METRICS = [["", "Manual tick"], ["revisions", "Revisions done today"], ["new", "New PYQs today (any subject)"], ...SUBJECTS.map((k) => [`new:${k}`, `New ${SUBJECT_SHORT[k]} PYQs today`]), ["cards", "Flashcards + theory recalled"], ["mock", "Mocks submitted"], ["speed", "Speed-drill answers"], ["attempts", "Any answers today"]] as const;
const h = (min: number) => (min / 60).toFixed(1);

export default async function PlannerPage() {
  const user = await requireUser();
  const s = settingsOf(user);
  const today = dayKey();
  const weekEnd = new Date(today.getTime() + 7 * 864e5);
  const weekAgo = new Date(today.getTime() - 6 * 864e5);
  const [tasks, overdue, time, logs, routines, goal, forecast, bySubject, chapters] = await Promise.all([
    db.planTask.findMany({ where: { userId: user.id, day: { gte: today, lt: weekEnd } }, orderBy: [{ day: "asc" }, { done: "asc" }, { createdAt: "asc" }] }),
    db.planTask.count({ where: { userId: user.id, done: false, day: { lt: today } } }),
    studyTime(user.id, s),
    db.studyLog.findMany({ where: { userId: user.id }, orderBy: [{ day: "desc" }, { createdAt: "desc" }], take: 25 }),
    db.planRoutine.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" } }),
    goalOverview(user.id, s),
    revisionForecast(user.id, 14),
    db.studyLog.groupBy({ by: ["subject"], where: { userId: user.id, day: { gte: weekAgo } }, _sum: { minutes: true } }),
    db.chapter.findMany({ orderBy: [{ subject: { order: "asc" } }, { order: "asc" }], select: { id: true, name: true, subject: { select: { code: true } } } }),
  ]);
  const progress = await taskProgress(user.id, tasks);
  const days = [...Array(7)].map((_, i) => new Date(today.getTime() + i * 864e5));
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const maxDue = Math.max(s.dailyRevisionCap, ...forecast.map((f) => f.due));
  const actual = (code: string | null) => bySubject.find((b) => b.subject === code)?._sum.minutes ?? 0;

  const pace = goal.core, examDays = s.examDate ? daysBetween(goal.today, s.examDate.slice(0, 10)) : 0;
  return (
    <div className="space-y-5">
      <PageHeader kicker="Planner" title="Plan the week"
        subtitle={<>Daily plan {h(s.dailyMinutes)} h · today {h(time.todayMin)} h logged · {time.streak}-day streak{examDays > 0 ? ` · ${examDays} days to exam` : ""}{!s.examDate && <> · <Link href="/settings" className="text-violet">set exam date</Link></>}</>}
        actions={<div className="flex flex-wrap gap-2">
          <form action={missionToPlan}><button className="btn btn-primary"><Sparkles className="h-4 w-4" /> Add today’s mission</button></form>
          <form action={autoFillWeek}><button className="btn btn-ghost" disabled={!routines.some((r) => r.active)} title={routines.length ? "Create this week's tasks from your routines" : "Add a routine first"}><CalendarPlus className="h-4 w-4" /> Auto-fill week</button></form>
          {overdue > 0 && <form action={carryOver}><button className="btn btn-ghost"><ArrowRightLeft className="h-4 w-4" /> Carry over {overdue} unfinished</button></form>}
        </div>} />
      <HowTo items={[
        "Add today's mission creates today's work, in priority order, as tasks that track themselves: counters such as 12/15 fill in as you practise, and the task shows as done when the target is reached.",
        "Routines are recurring tasks (e.g. Mon/Wed/Fri: 30 GA PYQs). Press Auto-fill week to create the next 7 days of tasks from them; it never duplicates.",
        "Set a day type per day: revision-only and mock-only days keep your streak with any activity, and the mission drops new PYQs on them. Rest days are skipped without breaking the streak.",
        "Pacing: PYQs left ÷ (days to exam − buffer) = PYQs needed per day; compared with your 7-day average gives Ahead / On track / Behind.",
        "Log offline study in hours (1.5 = 1 h 30 min). Wrong entry? Delete it from Recent logs.",
        "Tracked chapter task: pick a chapter and its progress shows as attempted/total until you finish it.",
      ]} />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Pacing">
          {pace.need == null ? <p className="text-sm text-muted"><Link href="/settings" className="text-violet">Set your exam date</Link> to get a run-rate.</p> : (
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-muted">2018 to 2026 problems left, except GS</span><b>{pace.left.toLocaleString("en-IN")}</b></div>
              <div className="flex justify-between"><span className="text-muted">Days left before {goal.bufferDays}-day revision</span><b>{goal.daysLeft}</b></div>
              <div className="flex justify-between"><span className="text-muted">Needed per day (except GS)</span><b>{pace.need}</b></div>
              <div className="flex justify-between"><span className="text-muted">Your 7-day average</span><b>{Math.round(pace.avg7)}</b></div>
              <div className={`mt-2 rounded-lg px-3 py-2 text-center font-semibold ${pace.status === "Behind" ? "bg-bad/15 text-bad" : pace.status === "Ahead" ? "bg-ok/15 text-ok" : "bg-warn/15 text-warn"}`}>{pace.status}</div>
            </div>
          )}
        </Card>
        <Card title="Planned vs actual (last 7 days, hours)">
          <form action={savePlanHours} className="space-y-1.5 text-sm">
            {SUBJECTS.map((k) => {
              const plan = s.subjectHours[k] * 7, act = actual(k) / 60;
              return (
                <div key={k} className="flex items-center gap-2">
                  <span className="w-20 shrink-0"><SubjectDot code={k} /> {SUBJECT_SHORT[k]}</span>
                  <input name={`h_${k}`} type="number" step="0.25" min={0} max={12} defaultValue={s.subjectHours[k]} className="input !w-16 !px-1.5 !py-0.5 text-xs" aria-label={`${SUBJECT_SHORT[k]} hours per day`} />
                  <Bar value={act} max={Math.max(plan, 0.1)} tone={act >= plan ? "green" : "brand"} className="flex-1" h={5} />
                  <span className="w-20 text-right text-xs tabular-nums">{act.toFixed(1)} / {plan.toFixed(1)}</span>
                </div>
              );
            })}
            <div className="flex items-center justify-between pt-1 text-xs text-muted"><span>Unassigned: {(actual(null) / 60).toFixed(1)} h · boxes = planned hours per day</span>
              <label className="flex items-center gap-1">buffer <input name="bufferDays" type="number" min={0} max={120} defaultValue={s.bufferDays} className="input !w-14 !px-1.5 !py-0.5 text-xs" /> d</label></div>
            <button className="btn btn-sm w-full">Save plan</button>
          </form>
        </Card>
        <Card title="Revision load, next 14 days" action={<Link href="/revision" className="text-xs text-violet">revision →</Link>}>
          <div className="flex h-28 items-end gap-1">
            {forecast.map((f) => (
              <div key={f.day} className="flex flex-1 flex-col items-center gap-1" title={`${f.day}: ${f.due} due`}>
                <span className="text-[9px] tabular-nums text-faint">{f.due || ""}</span>
                <div className={`w-full rounded-t ${f.due > s.dailyRevisionCap ? "bg-bad" : "bg-violet"}`} style={{ height: `${Math.max(2, (f.due / maxDue) * 80)}px` }} />
                <span className="text-[9px] text-faint">{f.day.slice(8)}</span>
              </div>
            ))}
          </div>
          <p className="mt-1 text-xs text-muted">Red days exceed your cap of {s.dailyRevisionCap}. Use <Link href="/revision" className="text-violet">Smooth backlog</Link> to spread them.</p>
        </Card>
      </div>

      <Card title="Study time, last 7 days (hours)">
        <div className="grid grid-cols-7 gap-2 text-center text-xs">
          {time.week.map((w) => <div key={w.day}><Bar value={w.minutes} max={s.dailyMinutes} h={40} className="!rounded" /><div className="mt-1 text-muted">{w.day.slice(5)}</div><div>{h(w.minutes)}</div></div>)}
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {days.map((d) => {
            const list = tasks.filter((t) => iso(t.day) === iso(d));
            const type = s.dayTypes[iso(d)] ?? "";
            return (
              <Card key={iso(d)} title={<span className="flex items-center gap-2">{d.getTime() === today.getTime() ? "Today" : d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short", timeZone: "UTC" })}{type && <span className={`chip ${type === "rest" ? "" : "chip-violet"}`}>{DAY_TYPES.find(([k]) => k === type)?.[1]}</span>}</span>}
                action={<form action={setDayType} className="flex items-center gap-1"><input type="hidden" name="day" value={iso(d)} />
                  <select name="type" defaultValue={type} className="input !w-auto !py-0.5 text-xs" aria-label="Day type">{DAY_TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                  <button className="btn btn-sm !px-2 !py-0.5 text-xs">Set</button></form>}>
                {list.length === 0 ? <p className="text-sm text-faint">No tasks.</p> : (
                  <ul className="space-y-1.5">
                    {list.map((t) => {
                      const got = progress.get(t.id);
                      const auto = got != null && t.target ? got >= t.target : false;
                      const done = t.done || auto;
                      return (
                        <li key={t.id} className="flex flex-wrap items-center gap-2 text-sm">
                          <form action={toggleTask}><input type="hidden" name="id" value={t.id} /><button className={`flex h-5 w-5 items-center justify-center rounded border ${done ? "border-ok bg-ok/20 text-ok" : "border-line-2"}`} title={auto ? "Completed automatically" : t.done ? "Mark not done" : "Mark done"}>{done && <Check className="h-3 w-3" />}</button></form>
                          <span className={done ? "text-faint line-through" : ""}>{t.link ? <Link href={t.link} prefetch={false} className="hover:text-violet">{t.title}</Link> : t.title}</span>
                          {got != null && t.target && <span className={`chip ${auto ? "chip-green" : "chip-violet"} tabular-nums`}>{Math.min(got, t.target)}/{t.target}</span>}
                          {t.metric && got == null && <span className="chip text-faint" title="Counts only on its own day">auto</span>}
                          {t.subject && <span className="chip">{SUBJECT_SHORT[t.subject]}</span>}
                          {t.routineId && <Repeat className="h-3 w-3 text-faint" aria-label="from a routine" />}
                          {t.carriedFrom && <span className="chip chip-yellow">carried from {iso(t.carriedFrom).slice(5)}</span>}
                          <form action={deleteTask} className="ml-auto"><input type="hidden" name="id" value={t.id} /><button className="text-faint hover:text-bad" title="Delete task"><Trash2 className="h-3.5 w-3.5" /></button></form>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Card>
            );
          })}
        </div>
        <div className="space-y-5">
          <Card title="Add task">
            <form action={addTask} className="space-y-2">
              <input name="title" required placeholder="e.g. Percentage: Type 3 PYQs" className="input" />
              <input type="date" name="day" defaultValue={iso(today)} className="input" />
              <div className="grid grid-cols-2 gap-2">
                <select name="kind" className="input"><option value="custom">Custom</option><option value="practice">Practice</option><option value="revision">Revision</option><option value="theory">Theory</option><option value="mock">Mock</option></select>
                <select name="subject" className="input"><option value="">Any subject</option>{SUBJECTS.map((k) => <option key={k} value={k}>{SUBJECT_SHORT[k]}</option>)}</select>
              </div>
              <button className="btn btn-primary w-full">Add</button>
            </form>
          </Card>
          <Card title="Add auto-tracking task">
            <form action={addTrackedTask} className="space-y-2">
              <select name="metric" className="input" required defaultValue="">
                <option value="" disabled>What to count…</option>
                <optgroup label="Today">{METRICS.filter(([k]) => k).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</optgroup>
                <optgroup label="Finish a chapter (cumulative)">{chapters.map((c) => <option key={c.id} value={`chapter:${c.id}`}>{SUBJECT_SHORT[c.subject.code]} · {c.name}</option>)}</optgroup>
              </select>
              <input name="title" placeholder="Title (optional for chapters)" className="input" />
              <div className="grid grid-cols-2 gap-2">
                <input name="target" type="number" min={1} placeholder="Target (e.g. 15)" className="input" />
                <input type="date" name="day" defaultValue={iso(today)} className="input" />
              </div>
              <input name="link" placeholder="Link (optional, e.g. /practice)" className="input" />
              <button className="btn btn-ghost w-full">Add tracked task</button>
            </form>
          </Card>
          <Card title="Routines (recurring)">
            {routines.length > 0 && (
              <ul className="mb-3 space-y-1.5 text-sm">
                {routines.map((r) => (
                  <li key={r.id} className="flex items-center gap-2">
                    <span className={`min-w-0 flex-1 truncate ${r.active ? "" : "text-faint line-through"}`}>{r.title}<span className="block text-[11px] text-muted">{r.weekdays.map((w) => WD[w]).join(" ")}{r.target ? ` · target ${r.target}` : ""}{r.metric ? " · auto" : ""}</span></span>
                    <form action={toggleRoutine}><input type="hidden" name="id" value={r.id} /><button className="text-xs text-violet">{r.active ? "pause" : "resume"}</button></form>
                    <form action={deleteRoutine}><input type="hidden" name="id" value={r.id} /><button className="text-faint hover:text-bad" title="Delete routine"><Trash2 className="h-3.5 w-3.5" /></button></form>
                  </li>
                ))}
              </ul>
            )}
            <form action={addRoutine} className="space-y-2">
              <input name="title" required placeholder="e.g. 30 GA PYQs" className="input" />
              <div className="flex flex-wrap gap-1.5 text-xs">{WD.map((w, i) => <label key={w} className="chip cursor-pointer"><input type="checkbox" name="wd" value={i} defaultChecked={i > 0} className="mr-1" />{w}</label>)}</div>
              <div className="grid grid-cols-2 gap-2">
                <select name="metric" className="input" defaultValue="">{METRICS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                <input name="target" type="number" min={1} placeholder="Target" className="input" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select name="subject" className="input"><option value="">Any subject</option>{SUBJECTS.map((k) => <option key={k} value={k}>{SUBJECT_SHORT[k]}</option>)}</select>
                <input name="link" placeholder="Link (optional)" className="input" />
              </div>
              <button className="btn btn-ghost w-full">Add routine</button>
            </form>
          </Card>
          <Card title="Log study time">
            <form action={logHours} className="space-y-2">
              <p className="text-xs text-muted">Practice, revision and mock time is logged automatically. Log offline study (books, videos, classes) here in hours: 1.5 = 1 h 30 min.</p>
              <div className="grid grid-cols-2 gap-2">
                <input name="hours" type="number" step="0.25" min={0.25} max={16} required placeholder="Hours" className="input" />
                <select name="subject" className="input"><option value="">Subject</option>{SUBJECTS.map((k) => <option key={k} value={k}>{SUBJECT_SHORT[k]}</option>)}</select>
              </div>
              <input type="date" name="day" defaultValue={iso(today)} className="input" />
              <button className="btn btn-ghost w-full">Log</button>
            </form>
          </Card>
          <Card title="Recent logs">
            {logs.length === 0 ? <p className="text-sm text-faint">Nothing logged yet.</p> : (
              <ul className="scroll-thin max-h-64 space-y-1 overflow-y-auto pr-1 text-xs">
                {logs.map((l) => (
                  <li key={l.id} className="flex items-center gap-2">
                    <span className="w-12 text-muted">{iso(l.day).slice(5)}</span>
                    <span className="w-12 tabular-nums">{h(l.minutes)} h</span>
                    <span className="flex-1 truncate text-muted">{l.subject ? SUBJECT_SHORT[l.subject] : "—"} · {l.source}</span>
                    <form action={deleteLog}><input type="hidden" name="id" value={l.id} /><button className="text-faint hover:text-bad" title="Delete this log entry"><Trash2 className="h-3 w-3" /></button></form>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

import { ArrowRightLeft, Check, Sparkles, Trash2 } from "lucide-react";
import Link from "next/link";
import { addTask, carryOver, deleteTask, logMinutes, missionToPlan, toggleTask } from "@/app/actions/study";
import { Bar, Card, PageHeader, SUBJECT_SHORT } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { dayKey } from "@/lib/practice";
import { studyTime } from "@/lib/stats";

export const metadata = { title: "Planner" };

export default async function PlannerPage() {
  const user = await requireUser();
  const s = settingsOf(user);
  const today = dayKey();
  const weekEnd = new Date(today.getTime() + 7 * 864e5);
  const [tasks, overdue, time] = await Promise.all([
    db.planTask.findMany({ where: { userId: user.id, day: { gte: today, lt: weekEnd } }, orderBy: [{ day: "asc" }, { done: "asc" }, { createdAt: "asc" }] }),
    db.planTask.count({ where: { userId: user.id, done: false, day: { lt: today } } }),
    studyTime(user.id),
  ]);
  const days = [...Array(7)].map((_, i) => new Date(today.getTime() + i * 864e5));
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const examDays = s.examDate ? Math.ceil((new Date(s.examDate).getTime() - Date.now()) / 864e5) : null;
  return (
    <div className="space-y-5">
      <PageHeader kicker="Planner" title="Plan the week"
        subtitle={<>Daily target {Math.round(s.dailyMinutes / 60 * 10) / 10} h · today {time.todayMin} min logged · {time.streak}-day streak{examDays != null && examDays > 0 ? ` · ${examDays} days to exam` : ""}{!s.examDate && <> · <Link href="/settings" className="text-violet">set exam date</Link></>}</>}
        actions={<div className="flex flex-wrap gap-2">
          <form action={missionToPlan}><button className="btn btn-primary"><Sparkles className="h-4 w-4" /> Add today’s mission</button></form>
          {overdue > 0 && <form action={carryOver}><button className="btn btn-ghost"><ArrowRightLeft className="h-4 w-4" /> Carry over {overdue} unfinished</button></form>}
        </div>} />
      <Card title="Last 7 days (minutes)">
        <div className="grid grid-cols-7 gap-2 text-center text-xs">
          {time.week.map((w) => <div key={w.day}><Bar value={w.minutes} max={s.dailyMinutes} h={40} className="!rounded" /><div className="mt-1 text-muted">{w.day.slice(5)}</div><div>{w.minutes}</div></div>)}
        </div>
      </Card>
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          {days.map((d) => {
            const list = tasks.filter((t) => iso(t.day) === iso(d));
            return (
              <Card key={iso(d)} title={d.getTime() === today.getTime() ? "Today" : d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short", timeZone: "UTC" })}>
                {list.length === 0 ? <p className="text-sm text-faint">No tasks.</p> : (
                  <ul className="space-y-1.5">
                    {list.map((t) => (
                      <li key={t.id} className="flex items-center gap-2 text-sm">
                        <form action={toggleTask}><input type="hidden" name="id" value={t.id} /><button className={`flex h-5 w-5 items-center justify-center rounded border ${t.done ? "border-ok bg-ok/20 text-ok" : "border-line-2"}`} title={t.done ? "Mark not done" : "Mark done"}>{t.done && <Check className="h-3 w-3" />}</button></form>
                        <span className={t.done ? "text-faint line-through" : ""}>{t.link ? <Link href={t.link} prefetch={false} className="hover:text-violet">{t.title}</Link> : t.title}</span>
                        {t.subject && <span className="chip">{SUBJECT_SHORT[t.subject]}</span>}
                        {t.carriedFrom && <span className="chip chip-yellow">carried from {iso(t.carriedFrom).slice(5)}</span>}
                        <form action={deleteTask} className="ml-auto"><input type="hidden" name="id" value={t.id} /><button className="text-faint hover:text-bad" title="Delete task"><Trash2 className="h-3.5 w-3.5" /></button></form>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            );
          })}
        </div>
        <div className="space-y-5">
          <Card title="Add task">
            <form action={addTask} className="space-y-2">
              <input name="title" required placeholder="e.g. Percentage — Type 3 PYQs" className="input" />
              <input type="date" name="day" defaultValue={iso(today)} className="input" />
              <div className="grid grid-cols-2 gap-2">
                <select name="kind" className="input"><option value="custom">Custom</option><option value="practice">Practice</option><option value="revision">Revision</option><option value="theory">Theory</option><option value="mock">Mock</option></select>
                <select name="subject" className="input"><option value="">Any subject</option>{Object.entries(SUBJECT_SHORT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              </div>
              <button className="btn btn-primary w-full">Add</button>
            </form>
          </Card>
          <Card title="Log study time">
            <form action={logMinutes} className="space-y-2">
              <p className="text-xs text-muted">Practice time is logged automatically. Log offline study (books, videos, classes) here.</p>
              <div className="grid grid-cols-2 gap-2">
                <input name="minutes" type="number" min={1} max={720} required placeholder="Minutes" className="input" />
                <select name="subject" className="input"><option value="">Subject</option>{Object.entries(SUBJECT_SHORT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              </div>
              <input type="date" name="day" defaultValue={iso(today)} className="input" />
              <button className="btn btn-ghost w-full">Log</button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

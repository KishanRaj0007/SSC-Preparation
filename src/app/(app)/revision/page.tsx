import { CalendarClock, Layers, RotateCcw, Zap } from "lucide-react";
import Link from "next/link";
import { Card, Empty, PageHeader, SUBJECT_SHORT, SubjectDot, fmt } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { endOfToday, startOfToday } from "@/lib/questions";

export const metadata = { title: "Revision" };

export default async function RevisionPage() {
  const user = await requireUser();
  const s = settingsOf(user);
  const eod = endOfToday();
  const [bySubjectColor, overdue, forecast, cards, theory] = await Promise.all([
    db.$queryRaw<{ code: string; color: string; n: bigint }[]>`
      SELECT s.code, qs.color, count(*) n FROM "QuestionState" qs JOIN "Question" q ON q.id=qs."questionId" JOIN "Subject" s ON s.id=q."subjectId"
      WHERE qs."userId"=${user.id} AND NOT qs.suspended AND qs."dueAt" <= ${eod} GROUP BY 1,2`,
    db.questionState.count({ where: { userId: user.id, suspended: false, dueAt: { lt: startOfToday() } } }),
    db.$queryRaw<{ day: Date; n: bigint }[]>`
      SELECT date_trunc('day', "dueAt" + interval '330 minutes') AS day, count(*) n FROM "QuestionState"
      WHERE "userId"=${user.id} AND NOT suspended AND "dueAt" > ${eod} AND "dueAt" < ${eod}::timestamptz + interval '14 days' GROUP BY 1 ORDER BY 1`,
    db.flashcard.count({ where: { userId: user.id, dueAt: { lte: eod } } }),
    db.theoryState.count({ where: { userId: user.id, dueAt: { lte: eod } } }),
  ]);
  const subjects = ["MATH", "REASONING", "ENGLISH", "GA"].map((code) => {
    const rows = bySubjectColor.filter((r) => r.code === code);
    const c = (k: string) => Number(rows.find((r) => r.color === k)?.n ?? 0);
    return { code, red: c("red"), yellow: c("yellow"), green: c("green") + c("none"), total: rows.reduce((a, r) => a + Number(r.n), 0) };
  });
  const total = subjects.reduce((a, x) => a + x.total, 0);
  const maxF = Math.max(1, ...forecast.map((f) => Number(f.n)));
  return (
    <div className="space-y-6">
      <PageHeader kicker="Adaptive revision" title={`${fmt(total)} questions due today`}
        subtitle={<>Ladder {s.intervals.join(" → ")} days, adjusted by your accuracy, confidence, speed, guesses and lapses. Cap: {s.dailyRevisionCap}/day.{overdue > 0 && <span className="text-bad"> {fmt(overdue)} are overdue.</span>}</>}
        actions={total > 0 ? <Link href="/practice/start?mode=revision" prefetch={false} className="btn btn-primary"><RotateCcw className="h-4 w-4" /> Start revision</Link> : null} />
      {total === 0 ? (
        <Empty title="Nothing due right now">Questions enter the revision queue after you attempt them. Wrong, guessed or slow answers come back sooner.</Empty>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {subjects.map((x) => (
            <div key={x.code} className="card p-4">
              <div className="flex items-center gap-2 font-medium"><SubjectDot code={x.code} /> {SUBJECT_SHORT[x.code]}<span className="ml-auto text-2xl font-semibold">{x.total}</span></div>
              <div className="mt-2 flex gap-2 text-xs"><span className="chip chip-red">{x.red} red</span><span className="chip chip-yellow">{x.yellow} yellow</span><span className="chip chip-green">{x.green} other</span></div>
              {x.total > 0 && <Link href={`/practice/start?mode=revision&subject=${x.code}`} prefetch={false} className="btn btn-ghost btn-sm mt-3 w-full">Revise {SUBJECT_SHORT[x.code]}</Link>}
            </div>
          ))}
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" title={<span className="flex items-center gap-2"><CalendarClock className="h-4 w-4" /> Next 14 days</span>}>
          {forecast.length === 0 ? <p className="text-sm text-muted">No upcoming reviews scheduled yet.</p> : (
            <div className="flex h-40 items-end gap-1.5">
              {forecast.map((f) => (
                <div key={String(f.day)} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-[10px] text-muted">{Number(f.n)}</span>
                  <div className="w-full rounded-t bg-violet/70" style={{ height: `${(Number(f.n) / maxF) * 100}%` }} />
                  <span className="text-[10px] text-faint">{new Date(f.day).toISOString().slice(8, 10)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card title="Other recall queues">
          <div className="space-y-3 text-sm">
            <Link href="/flashcards/review" className="flex items-center gap-2 hover:text-violet"><Layers className="h-4 w-4" /> Flashcards due: <b className="ml-auto">{cards}</b></Link>
            <Link href="/theory/review" className="flex items-center gap-2 hover:text-violet"><Zap className="h-4 w-4" /> Theory recall due: <b className="ml-auto">{theory}</b></Link>
            <Link href="/practice/start?mode=speed" prefetch={false} className="flex items-center gap-2 hover:text-violet"><Zap className="h-4 w-4" /> Speed drill (correct but slow)</Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

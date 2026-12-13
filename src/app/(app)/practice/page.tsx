import { Brain, Dices, Gauge, Layers, RotateCcw, Target, Zap } from "lucide-react";
import Link from "next/link";
import { FilterFields } from "@/components/filter-fields";
import { Card, PageHeader, fmt } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { endOfToday } from "@/lib/questions";

export const metadata = { title: "Practice Arena" };

const EMPTY: Record<string, string> = {
  revision: "Nothing is due for revision right now.",
  speed: "No questions are flagged as too slow yet — they get flagged when you answer correctly but over your target time.",
  weak: "No red or yellow questions yet. Attempt some questions first.",
  mixed: "No questions match these filters.",
  custom: "No questions match these filters.",
  chapter: "This chapter has no questions in the bank yet.",
  pattern: "No questions are linked to this pattern yet.",
};

export default async function PracticePage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const [due, weak, slow, recent] = await Promise.all([
    db.questionState.count({ where: { userId: user.id, suspended: false, dueAt: { lte: endOfToday() } } }),
    db.questionState.count({ where: { userId: user.id, color: { in: ["red", "yellow"] } } }),
    db.questionState.count({ where: { userId: user.id, needsSpeed: true, lastCorrect: true } }),
    db.practiceSession.findMany({ where: { userId: user.id }, orderBy: { startedAt: "desc" }, take: 6 }),
  ]);
  const quick = [
    { href: "/practice/start?mode=revision", icon: RotateCcw, title: "Revision queue", sub: `${fmt(due)} due today`, tone: "text-crimson" },
    { href: "/practice/start?mode=weak&limit=30", icon: Target, title: "Weak questions", sub: `${fmt(weak)} red / yellow`, tone: "text-warn" },
    { href: "/practice/start?mode=speed", icon: Zap, title: "Speed drill", sub: `${fmt(slow)} correct-but-slow`, tone: "text-violet" },
    { href: "/practice/start?mode=mixed&status=unattempted&limit=25", icon: Dices, title: "Fresh mixed set", sub: "25 unattempted, random", tone: "text-ok" },
  ];
  return (
    <div className="space-y-6">
      <PageHeader kicker="Practice Arena" title="Practise with intent" subtitle="Every attempt is saved separately and feeds the revision engine. Answers are never shown before you commit." />
      {sp.empty && <div className="card border-warn/40 p-4 text-sm">{EMPTY[sp.empty] ?? "Nothing to practise for that selection."}</div>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {quick.map((q) => (
          <Link key={q.title} href={q.href} prefetch={false} className="card card-hover flex items-center gap-3 p-4">
            <q.icon className={`h-6 w-6 ${q.tone}`} />
            <div><div className="font-medium">{q.title}</div><div className="text-xs text-muted">{q.sub}</div></div>
          </Link>
        ))}
      </div>
      <Card title={<span className="flex items-center gap-2"><Layers className="h-4 w-4" /> Build a custom set</span>}>
        <form action="/practice/start" method="get" className="space-y-4">
          <FilterFields sp={sp} />
          <div className="flex flex-wrap items-center gap-3">
            <select name="mode" defaultValue="custom" className="input !w-auto !py-2" aria-label="Order">
              <option value="custom">Book order</option>
              <option value="mixed">Random order</option>
            </select>
            <select name="limit" defaultValue="25" className="input !w-auto !py-2" aria-label="Number of questions">
              {[10, 25, 50, 100, 200].map((n) => <option key={n} value={n}>{n} questions</option>)}
            </select>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="timed" value="1" /> Show per-question target timer</label>
            <button className="btn btn-primary ml-auto"><Brain className="h-4 w-4" /> Start practice</button>
          </div>
        </form>
      </Card>
      {recent.length > 0 && (
        <Card title={<span className="flex items-center gap-2"><Gauge className="h-4 w-4" /> Recent sessions</span>}>
          <ul className="divide-y divide-line">
            {recent.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <div className="min-w-0"><div className="truncate">{s.title}</div>
                  <div className="text-xs text-muted">{Math.min(s.position, s.questionIds.length)}/{s.questionIds.length} · {s.startedAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</div></div>
                <Link href={`/practice/${s.id}`} className="btn btn-ghost btn-sm">{s.position >= s.questionIds.length ? "Review" : "Resume"}</Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

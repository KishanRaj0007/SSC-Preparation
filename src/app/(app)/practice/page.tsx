import { Brain, Dices, Gauge, Layers, RotateCcw, Target, Trash2, Zap } from "lucide-react";
import Link from "next/link";
import { clearPracticeSessions, deletePracticeSession } from "@/app/actions/practice";
import { FilterFields, SORT_OPTIONS } from "@/components/filter-fields";
import { MatchCount } from "@/components/multi-select";
import { Card, HowTo, PageHeader, fmt } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { BOOKMARK_TAGS } from "@/lib/constants";
import { db } from "@/lib/db";
import { endOfToday } from "@/lib/questions";

export const metadata = { title: "Practice Arena" };

const EMPTY: Record<string, string> = {
  revision: "Nothing is due for revision right now.",
  speed: "No questions are flagged for speed yet. They get flagged when you answer correctly but too slowly, or mark \"Solved via long method\".",
  weak: "No red or yellow questions yet. Attempt some questions first.",
  errors: "No open mistakes match.",
  mixed: "No questions match these filters.",
  custom: "No questions match these filters.",
  chapter: "This chapter has no questions in the bank yet.",
  pattern: "No questions are linked to this pattern yet.",
};

export default async function PracticePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const [due, weak, slow, recent, bm] = await Promise.all([
    db.questionState.count({ where: { userId: user.id, suspended: false, retiredAt: null, dueAt: { lte: endOfToday() } } }),
    db.questionState.count({ where: { userId: user.id, color: { in: ["red", "yellow"] } } }),
    db.questionState.count({ where: { userId: user.id, needsSpeed: true, lastCorrect: true } }),
    db.practiceSession.findMany({ where: { userId: user.id }, orderBy: { startedAt: "desc" }, take: 12 }),
    db.$queryRaw<{ tag: string; n: bigint }[]>`SELECT unnest("bookmarkTags") tag, count(*) n FROM "QuestionState" WHERE "userId"=${user.id} AND bookmarked GROUP BY 1`,
  ]);
  const quick = [
    { href: "/practice/start?mode=revision", icon: RotateCcw, title: "Revision queue", sub: `${fmt(due)} due today`, tone: "text-crimson" },
    { href: "/practice/start?mode=weak&limit=30", icon: Target, title: "Weak questions", sub: `${fmt(weak)} red / yellow`, tone: "text-warn" },
    { href: "/practice/start?mode=speed", icon: Zap, title: "Speed drill", sub: `${fmt(slow)} slow or long-method`, tone: "text-violet" },
    { href: "/practice/start?mode=mixed&status=unattempted&limit=25", icon: Dices, title: "Fresh mixed set", sub: "25 unattempted, random", tone: "text-ok" },
  ];
  const empty = typeof sp.empty === "string" ? sp.empty : undefined;
  return (
    <div className="space-y-6">
      <PageHeader kicker="Practice Arena" title="Practise with intent" subtitle="Every attempt is saved separately and feeds revision and the Error Notebook. Answers are never shown before you commit." />
      <HowTo items={[
        "Filters accept several values: tick more than one subject, chapter, pattern, year or tier. The green chip shows how many questions match before you start.",
        "Only answerable questions are served (questions with unresolved text or no answer key are excluded) unless you pick that verification filter.",
        "Sort: sequential follows book/paper order, newest puts recent exams first, slowest/most-missed use your own history.",
        "Large sets come in batches of the size you choose. At the end of a batch, \"Next batch\" continues where you stopped.",
        "Hard cap: the question locks at your target time (Tier-I or Tier-II pace, from Settings) and whatever you selected is submitted.",
        "After a miss, \"Test me on 2 similar\" adds two unseen PYQs of the same pattern straight after it.",
        "Bookmarks can carry a reason (Good Shortcut, Tricky Concept…). Practise them by tag below.",
      ]} />
      {empty && <div className="card border-warn/40 p-4 text-sm">{EMPTY[empty] ?? "Nothing to practise for that selection."}</div>}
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
          <input type="hidden" name="mode" value="custom" />
          <FilterFields sp={sp} />
          <div className="flex flex-wrap items-center gap-3">
            <select name="sort" defaultValue="sequential" className="input !w-auto !py-2" aria-label="Order">
              {SORT_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <select name="limit" defaultValue="25" className="input !w-auto !py-2" aria-label="Batch size">
              {[10, 20, 25, 30, 50, 100, 200].map((n) => <option key={n} value={n}>{n} per batch</option>)}
            </select>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="hardcap" value="1" /> Hard cap at target time</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="silent" value="1" /> Silent timer</label>
            <span className="ml-auto"><MatchCount /></span>
            <button className="btn btn-primary"><Brain className="h-4 w-4" /> Start practice</button>
          </div>
        </form>
      </Card>
      <Card title="Practise bookmarks by reason">
        <div className="flex flex-wrap gap-2">
          <Link prefetch={false} href="/practice/start?mode=custom&btag=any&limit=50" className="chip chip-violet">All bookmarks</Link>
          {BOOKMARK_TAGS.map((t) => {
            const n = Number(bm.find((b) => b.tag === t)?.n ?? 0);
            return <Link key={t} prefetch={false} href={`/practice/start?mode=custom&btag=${encodeURIComponent(t)}&limit=50`} className={`chip ${n ? "" : "opacity-50"}`}>{t} · {n}</Link>;
          })}
        </div>
      </Card>
      {recent.length > 0 && (
        <Card title={<span className="flex items-center gap-2"><Gauge className="h-4 w-4" /> Recent sessions</span>}
          action={<form action={clearPracticeSessions}><input type="hidden" name="scope" value="done" /><button className="btn btn-ghost btn-sm text-xs">Clear finished</button></form>}>
          <ul className="divide-y divide-line">
            {recent.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <div className="min-w-0"><div className="truncate">{s.title}</div>
                  <div className="text-xs text-muted">{Math.min(s.position, s.questionIds.length)}/{s.questionIds.length} · {s.startedAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</div></div>
                <div className="flex items-center gap-2">
                  <Link href={`/practice/${s.id}`} className="btn btn-ghost btn-sm">{s.position >= s.questionIds.length ? "Review" : "Resume"}</Link>
                  <form action={deletePracticeSession}><input type="hidden" name="id" value={s.id} /><button className="text-faint hover:text-bad" title="Delete this session (your answers stay in history)"><Trash2 size={14} /></button></form>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

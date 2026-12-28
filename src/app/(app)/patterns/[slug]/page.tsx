import { Play } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Md } from "@/components/markdown";
import { CountInput } from "@/components/set-size";
import { TextFilter } from "@/components/text-filter";
import { Card, PageHeader, SUBJECT_SHORT, pct } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { GOAL_FROM } from "@/lib/goal";
import { buildWhere, usableWhere } from "@/lib/questions";
import { sessionCounts } from "@/lib/practice-progress";
import { patternStats } from "@/lib/stats";
import { plain } from "@/lib/plain";
import { unverifiedByPattern } from "@/lib/text-status";

export const metadata = { title: "Pattern" };

/** New problems are the Goal Tracker's years; a re-attempt can be any problem you have done. */
const WHICH = [["unattempted", `Not attempted yet, ${GOAL_FROM} on`], ["bonus", `Bonus: before ${GOAL_FROM}`], ["solved", "Solved: re-attempt"], ["", `All from ${GOAL_FROM} (re-attempt included)`], ["incorrect", "Last attempt wrong or unsolved"], ["red", "Red only"], ["errors", "Open in Error Notebook"]] as const;

export default async function PatternPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ empty?: string }> }) {
  const user = await requireUser();
  const { slug } = await params;
  const p = await db.pattern.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
    include: {
      subject: true, chapter: true, parent: { select: { slug: true, name: true } },
      variations: { select: { slug: true, name: true, frequency: true } },
      theory: { include: { theory: { select: { slug: true, title: true, kind: true, body: true } } } },
    },
  });
  if (!p) notFound();
  const stat = (await patternStats(user.id, p.subject.code, p.chapterId ?? undefined, { skip: settingsOf(user).skipUnverified })).find((x) => x.id === p.id);
  const { empty } = await searchParams;
  const skipUnverified = settingsOf(user).skipUnverified;
  // the same rules the practice set uses, so each number is what "Practise" can serve
  const counts = await Promise.all(WHICH.map(async ([status]) =>
    db.question.count({ where: { AND: [await buildWhere(user.id, { patternIds: [p.id], status: status === "bonus" ? undefined : status || undefined, bonus: status === "bonus", goal: true, skipUnverified }), usableWhere(false)] } })));
  // the latest set of this pattern, if it was left half-way: "Practise" would start a new one with other questions
  const last = await db.practiceSession.findFirst({ where: { userId: user.id, mode: "pattern", filters: { path: ["query"], string_contains: `pattern=${p.id}` } }, orderBy: { startedAt: "desc" } });
  const open = last && (await sessionCounts(user.id, [last], skipUnverified)).get(last.id);
  const [years, sample] = await Promise.all([
    db.$queryRaw<{ y: number; n: bigint }[]>`SELECT q."examYear" y, count(*) n FROM "QuestionPattern" qp JOIN "Question" q ON q.id=qp."questionId" WHERE qp."patternId"=${p.id} AND q."examYear" IS NOT NULL GROUP BY 1 ORDER BY 1`,
    db.question.findMany({ where: { patterns: { some: { patternId: p.id } }, duplicateOfId: null }, take: 8, orderBy: { examYear: "desc" }, select: { id: true, code: true, text: true, examRaw: true } }),
  ]);
  const bad = (await unverifiedByPattern()).get(p.id)?.all ?? 0;
  const maxY = Math.max(1, ...years.map((y) => Number(y.n)));
  return (
    <div className="space-y-5">
      <PageHeader kicker={`${SUBJECT_SHORT[p.subject.code]} · ${p.chapter?.name ?? "General"}${p.parent ? ` · variation of ${p.parent.name}` : ""}`} title={p.name} subtitle={<>{p.description} {p.parent && <Link href={`/patterns/${p.parent.slug}`} className="text-violet hover:underline">Main pattern: {p.parent.name} →</Link>}</>}
        actions={<>
          {p.subject.code !== "COMPUTER" && <Link href={`/goal?s=${p.subject.code}#${p.subject.code}`} className="btn btn-ghost">← Goal Tracker</Link>}
          <form action="/practice/start" className="flex flex-wrap items-center gap-2">
            <input type="hidden" name="mode" value="pattern" /><input type="hidden" name="goal" value="1" /><input type="hidden" name="pattern" value={p.id} /><input type="hidden" name="back" value={`/patterns/${p.slug}`} />
            <select name="status" defaultValue={counts[0] ? "unattempted" : counts[1] ? "bonus" : ""} className="input !w-auto !py-1.5 text-sm" aria-label="Which questions">
              {WHICH.map(([v, l], i) => <option key={v} value={v}>{l} ({counts[i]})</option>)}
            </select>
            <label className="flex items-center gap-2 text-sm">Questions <CountInput tab="pattern" def={20} /></label>
            <select name="sort" defaultValue="random" className="input !w-auto !py-1.5 text-sm" aria-label="Order"><option value="random">Random</option><option value="newest">Newest first</option><option value="sequential">Book order</option></select>
            <button className="btn btn-primary"><Play className="h-4 w-4" /> Practise</button>
          </form></>} />
      {last && !!open?.answered && open.left > 0 && (
        <div className="card flex flex-wrap items-center gap-3 border-violet/40 p-3 text-sm">
          <span className="flex-1"><b>You have an unfinished set:</b> {open.answered} of {open.answered + open.left} done. <span className="text-muted">Practise starts a new set.</span></span>
          <Link href={`/practice/${last.id}`} className="btn btn-violet btn-sm"><Play className="h-4 w-4" /> Resume it</Link>
        </div>
      )}
      {empty && <div className="card border-warn/40 p-3 text-sm text-warn">No more questions of that kind in this pattern. Pick another choice from the list.</div>}
      <TextFilter n={bad} where="in this pattern" />
      {stat && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[[`Problems ${GOAL_FROM} to 2026`, stat.total], ["Done", `${stat.attempted} (${pct(stat.coverage)})`], ["Total attempts", stat.attempts], ["Accuracy", pct(stat.accuracy)], ["Average time", stat.avgSec == null ? "—" : `${Math.round(stat.avgSec)}s`], ["Mastery", stat.level.label]].map(([l, v]) => (
            <div key={String(l)} className="card p-3"><div className="text-xs text-muted">{l}</div><div className="text-lg font-semibold">{v}</div></div>
          ))}
        </div>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="How to solve">{p.approach ? <Md>{p.approach}</Md> : <p className="text-sm text-muted">No approach written yet.</p>}</Card>
        <div className="space-y-5">
          {p.shortcuts && <Card title="Shortcuts"><Md>{p.shortcuts}</Md></Card>}
          {p.traps && <Card title="Traps & common mistakes"><Md>{p.traps}</Md></Card>}
        </div>
      </div>
      {p.theory.length > 0 && (
        <Card title="Minimum theory needed">
          <div className="grid gap-3 md:grid-cols-2">{p.theory.map(({ theory: t }) => (
            <Link key={t.slug} href={`/theory/${t.slug}`} className="rounded-lg border border-line p-3 hover:border-line-2">
              <div className="text-xs text-muted">{t.kind.toLowerCase()}</div><div className="font-medium">{t.title}</div>
              <div className="mt-1 line-clamp-3 text-sm text-muted">{t.body.replace(/[#$*`]/g, "")}</div>
            </Link>
          ))}</div>
        </Card>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Year-wise frequency (from linked PYQs)">
          {years.length === 0 ? <p className="text-sm text-muted">No dated questions linked yet.</p> : (
            <div className="space-y-1.5">{years.map((y) => (
              <div key={y.y} className="flex items-center gap-2 text-sm"><span className="w-10 text-muted">{y.y}</span>
                <div className="h-2 rounded bg-crimson/70" style={{ width: `${(Number(y.n) / maxY) * 80}%` }} /><span className="text-xs">{Number(y.n)}</span></div>
            ))}</div>
          )}
          {p.variations.length > 0 && <div className="mt-4"><div className="label">Variations</div><div className="flex flex-wrap gap-1.5">{p.variations.map((v) => <Link key={v.slug} href={`/patterns/${v.slug}`} className="chip chip-violet">{v.name} · {v.frequency}</Link>)}</div></div>}
        </Card>
        <Card title="Recent PYQs of this pattern">
          {sample.length === 0 ? <p className="text-sm text-muted">No questions are linked yet. The classifier links questions by keyword rules; you can also link manually from a question page.</p> : (
            <ul className="space-y-2">{sample.map((q) => <li key={q.id}><Link href={`/questions/${q.id}`} className="block text-sm hover:text-violet"><span className="line-clamp-2">{plain(q.text)}</span><span className="text-xs text-muted">{q.examRaw}</span></Link></li>)}</ul>
          )}
        </Card>
      </div>
    </div>
  );
}

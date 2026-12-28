import Link from "next/link";
import { TextFilter } from "@/components/text-filter";
import { Bar, Empty, HowTo, PageHeader, SUBJECT_SHORT, SubjectDot, pct } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { patternStats } from "@/lib/stats";
import { unverifiedByPattern } from "@/lib/text-status";

export const metadata = { title: "Patterns" };
const TONE = { green: "chip-green", yellow: "chip-yellow", red: "chip-red", muted: "" } as const;

export default async function PatternsPage({ searchParams }: { searchParams: Promise<{ subject?: string }> }) {
  const user = await requireUser();
  const { subject } = await searchParams;
  const rows = (await patternStats(user.id, subject)).filter((p) => !p.parentId);
  const bad = await unverifiedByPattern();
  const bySubject = new Map<string, typeof rows>();
  for (const r of rows) bySubject.set(r.subject, [...(bySubject.get(r.subject) ?? []), r]);
  return (
    <div className="space-y-6">
      <PageHeader kicker="Pattern intelligence" title="Patterns" actions={<Link href="/coverage" className="btn btn-ghost">Coverage by sub-pattern</Link>}
        subtitle="A pattern is a recognisable question type with one solving approach. Mastery here is about the pattern; it never marks any question as completed." />
      <HowTo items={["Open a pattern to read its approach, shortcuts and traps, then practise it: choose how many questions and which ones (not attempted yet, solved ones to re-attempt, all including re-attempts, wrong last time, red, or open mistakes).", "Attempts counts every answer you have given on the pattern's questions, re-attempts included. Avg time is the average time you took per answer; questions you left unsolved are not in it.", "Weak patterns also show up in the Error Notebook's Pattern clusters and in Analytics."]} />
      <TextFilter />
      <div className="flex flex-wrap gap-2">
        <Link href="/patterns" className={`chip ${!subject ? "chip-violet" : ""}`}>All</Link>
        {Object.entries(SUBJECT_SHORT).map(([k, v]) => <Link key={k} href={`/patterns?subject=${k}`} className={`chip ${subject === k ? "chip-violet" : ""}`}>{v}</Link>)}
      </div>
      {rows.length === 0 && <Empty title="No patterns yet">Run <code>npm run db:seed</code> to load the starter pattern library.</Empty>}
      {[...bySubject.entries()].map(([code, ps]) => (
        <section key={code} className="space-y-2">
          <h2 className="flex items-center gap-2 font-display text-lg"><SubjectDot code={code} /> {SUBJECT_SHORT[code]}</h2>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {ps.map((p) => (
              <Link key={p.id} href={`/patterns/${p.slug}`} className="card card-hover block p-4">
                <div className="flex items-start justify-between gap-2">
                  <div><div className="font-medium">{p.name}</div><div className="text-xs text-muted">{p.chapter ?? "General"}{bad.has(p.id) && <span className="text-warn"> · {bad.get(p.id)!.all} text unverified</span>}</div></div>
                  <span className={`chip ${TONE[p.level.tone]}`}>{p.level.label}</span>
                </div>
                <div className="mt-3 grid grid-cols-5 gap-2 text-xs text-muted">
                  <div><b className="block text-sm text-text">{p.total}</b>PYQs linked</div>
                  <div><b className="block text-sm text-text">{p.attempts}</b>attempts</div>
                  <div><b className="block text-sm text-text">{pct(p.coverage)}</b>attempted</div>
                  <div><b className="block text-sm text-text">{pct(p.accuracy)}</b>accuracy</div>
                  <div><b className="block text-sm text-text">{p.avgSec == null ? "—" : `${Math.round(p.avgSec)}s`}</b>avg time</div>
                </div>
                <Bar className="mt-3" value={p.level.score} max={100} tone={p.level.tone === "muted" ? "brand" : p.level.tone} />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

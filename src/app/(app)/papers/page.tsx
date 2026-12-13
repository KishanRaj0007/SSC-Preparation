import { ScrollText } from "lucide-react";
import Link from "next/link";
import { Card, Empty, PageHeader, SUBJECT_SHORT, SubjectDot, fmt } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "SSC CGL papers" };

type Row = { paper: string; d: Date | null; shift: string | null; name: string | null; code: string; total: bigint; usable: bigint; tried: bigint };

/** Official SSC CGL papers imported from the external dataset, practisable section by section in paper order. */
export default async function PapersPage({ searchParams }: { searchParams: Promise<{ tier?: string; year?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const rows = await db.$queryRaw<Row[]>`
    SELECT q."examRaw" paper, min(q."examDate") d, min(q."examShift") shift, min(q."examName") name, s.code::text code,
           count(*) total,
           count(*) FILTER (WHERE q."textStatus" <> 'UNRESOLVED') usable,
           count(st."questionId") FILTER (WHERE st.attempts > 0) tried
    FROM "Question" q JOIN "Subject" s ON s.id = q."subjectId"
    LEFT JOIN "QuestionState" st ON st."questionId" = q.id AND st."userId" = ${user.id}
    WHERE q."sourceSection" = 'dataset:ssc-all-exam' AND q."examRaw" IS NOT NULL
    GROUP BY q."examRaw", s.code, s."order" ORDER BY d DESC NULLS LAST, q."examRaw", s."order"`;
  if (!rows.length) {
    return (
      <div className="space-y-6">
        <PageHeader kicker="Previous papers" title="SSC CGL papers" />
        <Empty title="No CGL papers imported yet">Run <code>python -m ssc_worker import-cgl &lt;dataset&gt;</code> from the worker folder (see README).</Empty>
      </div>
    );
  }
  const papers = new Map<string, { paper: string; d: Date | null; shift: string | null; name: string | null; subjects: Row[] }>();
  for (const r of rows) {
    const p = papers.get(r.paper) ?? { paper: r.paper, d: r.d, shift: r.shift, name: r.name, subjects: [] };
    p.subjects.push(r);
    papers.set(r.paper, p);
  }
  const tier = sp.tier === "2" ? "Tier-II" : sp.tier === "1" ? "Tier-I" : null;
  const list = [...papers.values()].filter((p) => (!tier || p.name?.endsWith(tier)) && (!sp.year || String(p.d?.getUTCFullYear()) === sp.year));
  const years = [...new Set([...papers.values()].map((p) => p.d?.getUTCFullYear()).filter(Boolean))] as number[];
  const byYear = new Map<number, typeof list>();
  for (const p of list) {
    const y = p.d?.getUTCFullYear() ?? 0;
    byYear.set(y, [...(byYear.get(y) ?? []), p]);
  }
  const total = rows.reduce((a, r) => a + Number(r.total), 0);
  const chip = (active: boolean) => `chip ${active ? "chip-violet" : ""}`;
  return (
    <div className="space-y-6">
      <PageHeader kicker="Previous papers" title="SSC CGL papers"
        subtitle={<>{fmt(papers.size)} official papers · {fmt(total)} Quant, Reasoning and English questions. Practise a section in the order it was set. Source: the public <i>ssc-all-exam</i> dataset; its answer keys and solutions come from a test-series site and are labelled “external” until you verify them.</>} />
      <div className="flex flex-wrap gap-2 text-sm">
        <Link href="/papers" className={chip(!sp.tier && !sp.year)}>All</Link>
        <Link href="/papers?tier=1" className={chip(sp.tier === "1")}>Tier-I</Link>
        <Link href="/papers?tier=2" className={chip(sp.tier === "2")}>Tier-II</Link>
        {years.sort((a, b) => b - a).map((y) => <Link key={y} href={`/papers?year=${y}${sp.tier ? `&tier=${sp.tier}` : ""}`} className={chip(sp.year === String(y))}>{y}</Link>)}
      </div>
      {[...byYear.entries()].map(([y, ps]) => (
        <Card key={y} title={<span className="flex items-center gap-2"><ScrollText className="h-4 w-4" /> {y || "Undated"} · {ps.length} papers</span>} pad={false}>
          <ul className="divide-y divide-line">
            {ps.map((p) => (
              <li key={p.paper} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 text-sm">
                <div className="min-w-56 flex-1">
                  <div className="font-medium">{p.d ? p.d.toLocaleDateString("en-IN", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" }) : "—"}{p.shift ? ` · ${p.shift}` : ""}</div>
                  <div className="text-xs text-muted">{p.name}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {p.subjects.map((s) => (
                    <Link key={s.code} prefetch={false} className="btn btn-ghost btn-sm" title={`${Number(s.tried)} of ${Number(s.total)} attempted${Number(s.usable) < Number(s.total) ? ` · ${Number(s.total) - Number(s.usable)} need a passage that the source lacks` : ""}`}
                      href={`/practice/start?mode=paper&paper=${encodeURIComponent(p.paper)}&subject=${s.code}&limit=200&dupes=1`}>
                      <SubjectDot code={s.code} /> {SUBJECT_SHORT[s.code]} {Number(s.usable)}
                      {Number(s.tried) > 0 && <span className="text-xs text-ok">· {Number(s.tried)} done</span>}
                    </Link>
                  ))}
                  <Link prefetch={false} className="btn btn-primary btn-sm" href={`/practice/start?mode=paper&paper=${encodeURIComponent(p.paper)}&limit=200&dupes=1`}>All sections</Link>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}

import { BookOpen, ScrollText, Timer } from "lucide-react";
import Link from "next/link";
import { startPaperMock } from "@/app/actions/mocks";
import { SetSizeBar, StartButton } from "@/components/set-size";
import { TextFilter } from "@/components/text-filter";
import { Card, Empty, HowTo, PageHeader, SUBJECT_SHORT, SubjectDot, fmt } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { SQL_UNVERIFIED, sqlTextOk } from "@/lib/text-status";

export const metadata = { title: "SSC CGL papers" };

type Row = { paper: string; d: Date | null; shift: string | null; name: string | null; code: string; tier: number | null; total: bigint; usable: bigint; bad: bigint; tried: bigint; right: bigint };

/** Official SSC CGL papers imported from the external dataset, practisable section by section in paper order. */
export default async function PapersPage({ searchParams }: { searchParams: Promise<{ tier?: string; year?: string; hide?: string; status?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const skip = settingsOf(user).skipUnverified;
  const rows = await db.$queryRaw<Row[]>`
    SELECT q."examRaw" paper, min(q."examDate") d, min(q."examShift") shift, min(q."examName") name, s.code::text code, max(q."examTier") tier,
           count(*) total,
           count(*) FILTER (WHERE q."textStatus" <> 'UNRESOLVED' AND q."correctKey" IS NOT NULL ${sqlTextOk(skip)}) usable,
           count(*) FILTER (WHERE q."textStatus" <> 'UNRESOLVED' AND q."correctKey" IS NOT NULL AND ${SQL_UNVERIFIED}) bad,
           count(st."questionId") FILTER (WHERE st.attempts > 0) tried,
           count(st."questionId") FILTER (WHERE st.attempts > 0 AND st.correct > 0 AND st.wrong = 0) "right"
    FROM "Question" q JOIN "Subject" s ON s.id = q."subjectId"
    LEFT JOIN "QuestionState" st ON st."questionId" = q.id AND st."userId" = ${user.id}
    WHERE q."sourceSection" IN ('dataset:ssc-all-exam', 'pdf:official-paper') AND q."examRaw" IS NOT NULL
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
  const sims = await db.mockAttempt.findMany({ where: { userId: user.id, kind: "paper", submittedAt: { not: null } }, orderBy: { startedAt: "desc" }, select: { id: true, title: true, score: true, maxScore: true } });
  const simOf = (paper: string) => sims.find((m) => m.title === paper);
  const statusOf = (p: { subjects: Row[] }) => {
    const usable = p.subjects.reduce((a, s) => a + Number(s.usable), 0), tried = p.subjects.reduce((a, s) => a + Number(s.tried), 0);
    return tried === 0 ? "new" : tried >= usable ? "done" : "progress";
  };
  const tier = sp.tier === "2" ? "Tier-II" : sp.tier === "1" ? "Tier-I" : null;
  const list = [...papers.values()].filter((p) => (!tier || p.name?.endsWith(tier)) && (!sp.year || String(p.d?.getUTCFullYear()) === sp.year)
    && (sp.hide !== "1" || statusOf(p) !== "done") && (!sp.status || statusOf(p) === sp.status));
  const counts = { new: 0, progress: 0, done: 0 } as Record<string, number>;
  for (const p of papers.values()) counts[statusOf(p)]++;
  const q = (o: Record<string, string | undefined>) => `/papers?${new URLSearchParams(Object.entries({ tier: sp.tier, year: sp.year, hide: sp.hide, status: sp.status, ...o }).filter(([, v]) => v) as [string, string][])}`;
  const years = [...new Set([...papers.values()].map((p) => p.d?.getUTCFullYear()).filter(Boolean))] as number[];
  const byYear = new Map<number, typeof list>();
  for (const p of list) {
    const y = p.d?.getUTCFullYear() ?? 0;
    byYear.set(y, [...(byYear.get(y) ?? []), p]);
  }
  const total = rows.reduce((a, r) => a + Number(r.total), 0);
  const lacking = (s: Row) => Number(s.total) - Number(s.usable) - (skip ? Number(s.bad) : 0);
  const chip = (active: boolean) => `chip ${active ? "chip-violet" : ""}`;
  return (
    <div className="space-y-6">
      <PageHeader kicker="Previous papers" title="SSC CGL papers"
        subtitle={<>{fmt(papers.size)} official papers · {fmt(total)} questions. {counts.done} completed · {counts.progress} in progress · {counts.new} not started.</>} />
      <HowTo items={[
        <><b>Timed</b> runs the whole shift as an exam (2026 sectional timing, no pause) and records it in Mock History. <b>Untimed</b> section buttons open it as practice in the order it was set.</>,
        "Status: Not started, In progress, Completed (every answerable question attempted). The score shown is a raw score from your answers so far (+2/−0.5 Tier-I, +3/−1 Tier-II), counting a question as right only if you never missed it.",
        "Source: the public ssc-all-exam dataset. Its answer keys and solutions come from a test-series site and are labelled \"external\" until you verify them. GA for the 2025 Tier-I shifts comes from the official-paper PDFs of those shifts (answers only, no worked solutions).",
      ]} />
      <TextFilter n={rows.reduce((a, r) => a + Number(r.bad), 0)} where="in these papers" />
      <SetSizeBar tab="papers" what="a subject or Untimed (Timed is always the full paper)" />
      <div className="flex flex-wrap gap-2 text-sm">
        <Link href="/papers" className={chip(!sp.tier && !sp.year && !sp.status)}>All</Link>
        <Link href={q({ tier: "1" })} className={chip(sp.tier === "1")}>Tier-I</Link>
        <Link href={q({ tier: "2" })} className={chip(sp.tier === "2")}>Tier-II</Link>
        {years.sort((a, b) => b - a).map((y) => <Link key={y} href={q({ year: String(y) })} className={chip(sp.year === String(y))}>{y}</Link>)}
        <span className="mx-1 text-faint">|</span>
        {[["new", "Not started"], ["progress", "In progress"], ["done", "Completed"]].map(([k, l]) => <Link key={k} href={q({ status: sp.status === k ? undefined : k })} className={chip(sp.status === k)}>{l} · {counts[k]}</Link>)}
        <Link href={q({ hide: sp.hide === "1" ? undefined : "1" })} className={chip(sp.hide === "1")}>Hide completed</Link>
      </div>
      {[...byYear.entries()].map(([y, ps]) => (
        <Card key={y} title={<span className="flex items-center gap-2"><ScrollText className="h-4 w-4" /> {y || "Undated"} · {ps.length} papers</span>} pad={false}>
          <ul className="divide-y divide-line">
            {ps.map((p) => {
              const st = statusOf(p);
              const t2 = p.subjects.some((x) => x.tier === 2);
              const [mk, ng] = t2 ? [3, 1] : [2, 0.5];
              const score = p.subjects.reduce((a, x) => a + Number(x.right) * mk - (Number(x.tried) - Number(x.right)) * ng, 0);
              const sim = simOf(p.paper);
              const bad = p.subjects.reduce((a, x) => a + Number(x.bad), 0);
              return (
              <li key={p.paper} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 text-sm">
                <div className="min-w-56 flex-1">
                  <div className="flex items-center gap-2 font-medium">{p.d ? p.d.toLocaleDateString("en-IN", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" }) : "—"}{p.shift ? ` · ${p.shift}` : ""}
                    <span className={`chip ${st === "done" ? "chip-green" : st === "progress" ? "chip-yellow" : ""}`}>{st === "done" ? "Completed" : st === "progress" ? "In progress" : "Not started"}</span>
                    {bad > 0 && <span className="chip chip-yellow" title={p.subjects.filter((x) => Number(x.bad)).map((x) => `${SUBJECT_SHORT[x.code]} ${Number(x.bad)}`).join(", ")}>{bad} text unverified{skip ? " · skipped" : ""}</span>}</div>
                  <div className="text-xs text-muted">{p.name}{st !== "new" && <> · practice score <b className="text-text">{Math.round(score * 10) / 10}</b>/{p.subjects.reduce((a, x) => a + Number(x.usable), 0) * mk} ({p.subjects.map((x) => `${SUBJECT_SHORT[x.code]} ${Math.round((Number(x.right) * mk - (Number(x.tried) - Number(x.right)) * ng) * 10) / 10}`).join(", ")})</>}
                    {sim && <> · timed <Link href={`/mocks/${sim.id}/result`} className="text-violet">{sim.score}/{sim.maxScore}</Link></>}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {p.subjects.map((s) => (
                    <StartButton key={s.code} className="btn btn-ghost btn-sm" title={`${Number(s.tried)} of ${Number(s.total)} attempted${lacking(s) > 0 ? ` · ${lacking(s)} need a passage that the source lacks` : ""}`}
                      go={`mode=paper&paper=${encodeURIComponent(p.paper)}&subject=${s.code}&dupes=1`}>
                      <SubjectDot code={s.code} /> {SUBJECT_SHORT[s.code]} {Number(s.usable)}
                      {Number(s.tried) > 0 && <span className="text-xs text-ok">· {Number(s.tried)} done</span>}
                    </StartButton>
                  ))}
                  <StartButton className="btn btn-ghost btn-sm" go={`mode=paper&paper=${encodeURIComponent(p.paper)}&dupes=1`}><BookOpen size={14} /> Untimed</StartButton>
                  <form action={startPaperMock}><input type="hidden" name="paper" value={p.paper} /><button className="btn btn-primary btn-sm"><Timer size={14} /> Timed</button></form>
                </div>
              </li>
              );
            })}
          </ul>
        </Card>
      ))}
    </div>
  );
}

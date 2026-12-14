import { Download } from "lucide-react";
import Link from "next/link";
import { CountBars, Quadrant, TrendLine } from "@/components/charts";
import { Card, Empty, HowTo, PageHeader, SUBJECT_SHORT, SubjectDot, pct } from "@/components/ui";
import { chapterIntegrity, errorDrill, mockAnalytics, periodCompare, subjectTable } from "@/lib/analytics";
import { requireUser, settingsOf } from "@/lib/auth";
import { ERROR_LABEL } from "@/lib/constants";
import { recommendations } from "@/lib/insights";
import { KIND_LABEL } from "@/lib/mock";
import { dailyTrend, patternStats } from "@/lib/stats";

export const metadata = { title: "Analytics" };

const TABS = [["overview", "Overview"], ["chapters", "Chapters"], ["mocks", "Mocks"]] as const;

function Delta({ cur, prev, fmt = (v: number) => String(Math.round(v)), better = "up" }: { cur: number | null; prev: number | null; fmt?: (v: number) => string; better?: "up" | "down" }) {
  if (cur == null) return <span className="text-faint">—</span>;
  const d = prev == null ? null : cur - prev;
  const good = d == null || d === 0 ? null : (d > 0) === (better === "up");
  return <span>{fmt(cur)} {d != null && d !== 0 && <span className={`text-xs ${good ? "text-ok" : "text-bad"}`}>{d > 0 ? "▲" : "▼"} {fmt(Math.abs(d))}</span>}</span>;
}

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await requireUser();
  const s = settingsOf(user);
  const tab = (await searchParams).tab ?? "overview";
  const [trend, subj, chapters, cmp, mocks, errs, patterns, recs] = await Promise.all([
    dailyTrend(user.id, 42), subjectTable(user.id, s), chapterIntegrity(user.id), periodCompare(user.id),
    mockAnalytics(user.id), errorDrill(user.id), patternStats(user.id), recommendations(user.id),
  ]);
  if (!trend.length && !mocks.count && subj.every((x) => !x.attempts)) {
    return (<div className="space-y-5"><PageHeader kicker="Analytics" title="Your numbers" /><Empty title="No attempts yet">Analytics are computed only from your real attempts. Practise a few sets and come back.</Empty></div>);
  }
  const graded = chapters.filter((c) => c.attempts >= 5);
  const red = graded.filter((c) => (c.accuracy ?? 0) < 0.6).sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0));
  const orange = graded.filter((c) => (c.accuracy ?? 0) >= 0.6 && (c.accuracy ?? 0) < 0.8).sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0));
  const green = graded.filter((c) => (c.accuracy ?? 0) >= 0.8).sort((a, b) => (b.accuracy ?? 0) - (a.accuracy ?? 0));
  const quad = chapters.filter((c) => c.attempts >= 10 && c.avgSec).map((c) => {
    const tgt = s.targetSecondsT2[c.subject as keyof typeof s.targetSecondsT2] ?? 45;
    return { name: `${SUBJECT_SHORT[c.subject]} · ${c.name}`, ratio: Math.round((c.avgSec! / tgt) * 100) / 100, accuracy: Math.round(100 * (c.accuracy ?? 0)), attempts: c.attempts };
  });
  const paper1 = subj.filter((x) => x.code !== "COMPUTER");
  const t2Now = paper1.reduce((a, x) => a + (x.t2Score ?? 0), 0);
  const weakPatterns = patterns.filter((p) => p.attempts >= 5).sort((a, b) => (a.accuracy ?? 1) - (b.accuracy ?? 1)).slice(0, 10);
  const egoTotal = subj.reduce((a, x) => a + x.egoMin, 0);

  const list = (rows: typeof graded, tone: string) => rows.length === 0 ? <p className="text-sm text-faint">None.</p> : (
    <ul className="scroll-thin max-h-64 space-y-1 overflow-y-auto pr-1 text-sm">
      {rows.map((c) => <li key={c.id} className="flex justify-between gap-2"><Link prefetch={false} href={`/practice/start?mode=chapter&chapter=${c.id}&status=${tone === "green" ? "" : "incorrect"}&limit=15`} className="truncate hover:text-violet"><SubjectDot code={c.subject} /> {c.name}</Link><span className="shrink-0 tabular-nums text-muted">{pct(c.accuracy)} · {c.attempts}</span></li>)}
    </ul>
  );

  return (
    <div className="space-y-5">
      <PageHeader kicker="Analytics" title="Your numbers" subtitle="Everything here is computed from your saved attempts. Projections are labelled as such."
        actions={<a href="/api/analytics/export" className="btn btn-sm"><Download size={14} /> Export summary (CSV)</a>} />
      <HowTo items={[
        "Overview: subject table with net marks under Tier-I (+2/−0.5) and Tier-II (+3/−1) marking, your gap to the target, the last 14 days against the 14 before, speed vs accuracy, and ego-trap time (answers that took over 2× the target).",
        "Chapters: red (<60%), orange (60–80%) and green (≥80%) topics (5+ attempts), and a table of verified / usable / attempted / mastered PYQs per chapter with data-quality flags.",
        "Mocks: averages per mock type, section-wise accuracy including Computer, negative marks lost, and DEST typing speed.",
        "Click any chapter, pattern or mistake type to practise exactly that.",
      ]} />
      <div className="flex flex-wrap gap-2">{TABS.map(([k, l]) => <Link key={k} href={`/analytics?tab=${k}`} className={`chip ${tab === k ? "chip-violet" : ""}`}>{l}</Link>)}</div>

      {tab === "overview" && <>
        <Card title="Subjects" action={<span className="text-xs text-muted">Tier-II projection if you attempted every question at your practice accuracy</span>}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="text-left text-xs text-muted"><tr><th className="py-1">Subject</th><th>Graded</th><th>Accuracy</th><th>Time right / wrong</th><th>Target</th><th>Ego traps</th><th>Net / Q T-I</th><th>Net / Q T-II</th><th>T-I section</th><th>T-II section</th></tr></thead>
              <tbody>{subj.map((x) => (
                <tr key={x.code} className="border-t border-line">
                  <td className="py-1.5"><SubjectDot code={x.code} /> {SUBJECT_SHORT[x.code]}</td>
                  <td>{x.attempts}</td><td>{pct(x.accuracy)}</td>
                  <td>{x.secCorrect ? `${Math.round(x.secCorrect)}s` : "—"} / <span className={x.secWrong && x.secCorrect && x.secWrong > x.secCorrect ? "text-warn" : ""}>{x.secWrong ? `${Math.round(x.secWrong)}s` : "—"}</span></td>
                  <td>{x.target}s</td>
                  <td>{x.ego ? <span className="text-warn">{x.ego} · {x.egoMin} min</span> : "0"}</td>
                  <td>{x.netT1 == null ? "—" : x.netT1.toFixed(2)}</td><td>{x.netT2 == null ? "—" : x.netT2.toFixed(2)}</td>
                  <td>{x.t1Score == null ? "—" : `${x.t1Score}/${x.t1Max}`}</td><td>{x.t2Score == null ? "—" : `${x.t2Score}/${x.t2Max}`}{x.code === "COMPUTER" && <span className="text-[10px] text-faint"> qualifying</span>}</td>
                </tr>))}</tbody>
            </table>
          </div>
          <div className="mt-3 flex flex-wrap gap-3 text-sm">
            <span className="chip">Tier-II Paper-I projection <b className="ml-1">{Math.round(t2Now)}/390</b></span>
            <span className={`chip ${t2Now >= s.targetScore ? "chip-green" : "chip-red"}`}>Gap to {s.targetScore}: {t2Now >= s.targetScore ? `+${Math.round(t2Now - s.targetScore)}` : `−${Math.round(s.targetScore - t2Now)}`}</span>
            <span className="chip">Ego-trap time: {egoTotal} min</span>
            <span className="text-xs text-muted">Wrong answers that take longer than right ones mean you are fighting questions you should skip.</span>
          </div>
        </Card>

        <Card title="Last 14 days vs previous 14">
          <div className="grid grid-cols-2 gap-3 text-sm md:grid-cols-4 xl:grid-cols-8">
            {([
              ["Attempts", cmp.cur.attempts, cmp.prev.attempts, (v: number) => String(Math.round(v)), "up"],
              ["New PYQs", cmp.cur.newPyqs, cmp.prev.newPyqs, (v: number) => String(Math.round(v)), "up"],
              ["Accuracy", cmp.cur.accuracy, cmp.prev.accuracy, (v: number) => `${Math.round(v * 100)}%`, "up"],
              ["Avg time", cmp.cur.avgSec, cmp.prev.avgSec, (v: number) => `${Math.round(v)}s`, "down"],
              ["Study hours", cmp.cur.hours, cmp.prev.hours, (v: number) => v.toFixed(1), "up"],
              ["Mistakes fixed", cmp.cur.resolved, cmp.prev.resolved, (v: number) => String(v), "up"],
              ["Mocks", cmp.cur.mocks, cmp.prev.mocks, (v: number) => String(v), "up"],
              ["Mock avg", cmp.cur.mockPct, cmp.prev.mockPct, (v: number) => `${Math.round(v * 100)}%`, "up"],
            ] as const).map(([l, c, p, f, b]) => (
              <div key={l} className="card-flat px-3 py-2"><div className="text-[11px] uppercase tracking-wider text-faint">{l}</div><div className="mt-1 font-semibold"><Delta cur={c} prev={p} fmt={f} better={b} /></div></div>
            ))}
          </div>
        </Card>

        {recs.length > 0 && <Card title="Recommendations"><ul className="space-y-1.5 text-sm">{recs.map((r, i) => <li key={i} className="flex gap-2"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${r.tone === "red" ? "bg-bad" : r.tone === "yellow" ? "bg-warn" : r.tone === "green" ? "bg-ok" : "bg-info"}`} />{r.href ? <Link prefetch={false} href={r.href} className="hover:text-violet">{r.text}</Link> : r.text}</li>)}</ul></Card>}

        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="Speed vs accuracy (chapters, 10+ attempts)"><Quadrant data={quad} />
            <p className="mt-1 text-xs text-muted">Top-left: fast and accurate. Top-right: accurate but slow, so do speed drills. Bottom-left: fast but careless. Bottom-right: slow and wrong, so relearn the theory.</p></Card>
          <Card title="Mistake types (Error Notebook)">
            {errs.length === 0 ? <p className="text-sm text-muted">No mistakes recorded yet.</p> : (
              <ul className="space-y-1.5 text-sm">{errs.map((e) => (
                <li key={e.category} className="flex items-center gap-2">
                  <Link href={`/errors?category=${e.category}`} className="w-44 truncate hover:text-violet">{ERROR_LABEL[e.category] ?? e.category}</Link>
                  <div className="h-2 flex-1 overflow-hidden rounded bg-panel-2"><div className="h-full rounded bg-crimson" style={{ width: `${(100 * e.open) / Math.max(1, errs[0].open + errs[0].resolved)}%` }} /></div>
                  <span className="w-24 text-right text-xs tabular-nums">{e.open} open · {e.resolved} fixed</span>
                  {e.open > 0 && <Link prefetch={false} href={`/practice/start?mode=errors&eq=${encodeURIComponent(`category=${e.category}`)}&limit=20`} className="text-xs text-violet">drill</Link>}
                </li>))}</ul>
            )}
          </Card>
          <Card title="Daily accuracy (%), last 6 weeks"><TrendLine data={trend} x="day" y="accuracy" label="Accuracy" unit="%" domain={[0, 100]} /></Card>
          <Card title="Questions attempted per day"><CountBars data={trend} x="day" y="attempts" label="Attempts" /></Card>
          <Card title="Average seconds per question"><TrendLine data={trend} x="day" y="avgSec" label="Avg time" unit="s" /></Card>
          <Card title="Retention: accuracy on repeat attempts (%)"><TrendLine data={trend} x="day" y="retention" label="Retention" unit="%" domain={[0, 100]} /></Card>
          <Card title="Weakest patterns (5+ attempts)" action={<Link href="/patterns" className="text-xs text-violet">all patterns →</Link>}>
            {weakPatterns.length === 0 ? <p className="text-sm text-muted">Not enough data yet.</p> : (
              <ul className="space-y-1 text-sm">{weakPatterns.map((p) => <li key={p.id} className="flex justify-between gap-2"><Link href={`/patterns/${p.slug}`} className="truncate hover:text-violet"><SubjectDot code={p.subject} /> {p.name}</Link><span className="shrink-0 tabular-nums text-muted">{pct(p.accuracy)} · {p.attempts} attempts</span></li>)}</ul>
            )}
          </Card>
        </div>
      </>}

      {tab === "chapters" && <>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card title={<span className="text-bad">Red topics: under 60% ({red.length})</span>}>{list(red, "red")}</Card>
          <Card title={<span className="text-warn">Orange topics: 60–80% ({orange.length})</span>}>{list(orange, "orange")}</Card>
          <Card title={<span className="text-ok">Green topics: 80%+ ({green.length})</span>}>{list(green, "green")}</Card>
        </div>
        <Card title="Chapter table" action={<span className="text-xs text-muted">Verified = answer key confirmed · Usable = has a key and is not unresolved</span>}>
          <div className="scroll-thin max-h-[560px] overflow-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="sticky top-0 bg-panel text-left text-xs text-muted"><tr><th className="py-1">Chapter</th><th>Unique</th><th>Verified</th><th>Usable</th><th>Attempted</th><th>Mastered</th><th>Accuracy</th><th>Avg</th><th>Flags</th></tr></thead>
              <tbody>{chapters.filter((c) => c.total > 0).map((c) => (
                <tr key={c.id} className="border-t border-line align-top">
                  <td className="py-1.5"><Link prefetch={false} href={`/practice?chapter=${c.id}#questions`} className="hover:text-violet"><SubjectDot code={c.subject} /> {c.name}</Link></td>
                  <td>{c.total}</td><td>{c.verified}</td><td>{c.usable}</td>
                  <td>{c.attempted} <span className="text-xs text-faint">({Math.round((100 * c.attempted) / c.total)}%)</span></td>
                  <td>{c.mastered}</td><td>{pct(c.accuracy)}</td><td>{c.avgSec ? `${Math.round(c.avgSec)}s` : "—"}</td>
                  <td className="text-xs text-warn">{c.flags.join("; ")}</td>
                </tr>))}</tbody>
            </table>
          </div>
        </Card>
      </>}

      {tab === "mocks" && (mocks.count === 0 && !mocks.dest ? <Empty title="No mocks yet">Take a mock from the Mocks page; analysis appears here.</Empty> : <>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="Mock score trend (raw % of max, not normalised)"><TrendLine data={mocks.trend} x="day" y="pct" label="Raw score" unit="%" domain={[0, 100]} /></Card>
          <Card title="By mock type">
            <table className="w-full text-sm"><thead className="text-left text-xs text-muted"><tr><th>Type</th><th>Taken</th><th>Average</th><th>Best</th></tr></thead>
              <tbody>{mocks.byKind.map((k) => <tr key={k.kind} className="border-t border-line"><td className="py-1.5">{KIND_LABEL[k.kind] ?? k.kind}</td><td>{k.n}</td><td>{pct(k.avg)}</td><td>{pct(k.best)}</td></tr>)}</tbody></table>
            <div className="mt-3 flex flex-wrap gap-2 text-xs"><span className="chip chip-red">Negative marks lost: {mocks.negativeLoss}</span><span className="chip chip-yellow">Ego traps: {mocks.ego} ({mocks.egoMin} min)</span><Link href="/mocks?tab=history" className="chip">History & compare →</Link></div>
          </Card>
        </div>
        <Card title="Sections across all mocks">
          <table className="w-full text-sm"><thead className="text-left text-xs text-muted"><tr><th className="py-1">Section</th><th>Correct</th><th>Wrong</th><th>Skipped</th><th>Accuracy</th><th>Attempt rate</th><th>Marks</th><th>Negative lost</th><th>Time</th></tr></thead>
            <tbody>{mocks.sections.map((x) => <tr key={x.key} className="border-t border-line"><td className="py-1.5">{SUBJECT_SHORT[x.key] ? <><SubjectDot code={x.key} /> {SUBJECT_SHORT[x.key]}</> : x.name}</td><td>{x.c}</td><td>{x.w}</td><td>{x.u}</td><td>{pct(x.accuracy)}</td><td>{pct(x.attemptRate)}</td><td>{Math.round(x.score * 10) / 10}/{x.max}</td><td className="text-bad">{x.neg ? `−${x.neg}` : "0"}</td><td>{Math.round(x.sec / 60)} min</td></tr>)}</tbody></table>
        </Card>
        <Card title="DEST (typing)" action={<Link href="/typing" className="text-xs text-violet">take a typing test →</Link>}>
          {!mocks.dest ? <p className="text-sm text-muted">No typing tests yet.</p> : (
            <div className="flex flex-wrap gap-3 text-sm"><span className="chip">Tests: {mocks.dest.tests}</span><span className="chip">Avg pace: {mocks.dest.avgKeys15} key depressions / 15 min</span><span className="chip">Best: {mocks.dest.bestKeys15}</span><span className="chip">Accuracy {pct(mocks.dest.accuracy)}</span><span className="text-xs text-muted">The commonly reported DEST standard is about 2,000 key depressions in 15 minutes.</span></div>
          )}
        </Card>
      </>)}
    </div>
  );
}

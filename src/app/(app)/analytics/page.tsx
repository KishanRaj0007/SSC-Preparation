import Link from "next/link";
import { CountBars, TrendLine } from "@/components/charts";
import { Card, Empty, PageHeader, SUBJECT_SHORT, SubjectDot, pct } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { recommendations } from "@/lib/insights";
import { chapterStats, dailyTrend, errorBreakdown } from "@/lib/stats";

export const metadata = { title: "Analytics" };

export default async function AnalyticsPage() {
  const user = await requireUser();
  const s = settingsOf(user);
  const [trend, chapters, errors, recs, bySubject, mocks] = await Promise.all([
    dailyTrend(user.id, 42), chapterStats(user.id), errorBreakdown(user.id), recommendations(user.id),
    db.$queryRaw<{ code: string; att: bigint; cor: bigint; ms: number; guess: bigint; guess_ok: bigint; hi: bigint; hi_wrong: bigint }[]>`
      SELECT s.code, count(*) att, count(*) FILTER (WHERE a."isCorrect") cor, avg(a."timeMs")::float ms,
        count(*) FILTER (WHERE a.guessed) guess, count(*) FILTER (WHERE a.guessed AND a."isCorrect") guess_ok,
        count(*) FILTER (WHERE a.confidence=3) hi, count(*) FILTER (WHERE a.confidence=3 AND NOT a."isCorrect") hi_wrong
      FROM "Attempt" a JOIN "Question" q ON q.id=a."questionId" JOIN "Subject" s ON s.id=q."subjectId"
      WHERE a."userId"=${user.id} AND a."isCorrect" IS NOT NULL GROUP BY 1`,
    db.mockAttempt.findMany({ where: { userId: user.id, submittedAt: { not: null } }, orderBy: { startedAt: "asc" }, take: 30, select: { title: true, score: true, maxScore: true, startedAt: true } }),
  ]);
  if (!trend.length && !mocks.length) {
    return (<div className="space-y-5"><PageHeader kicker="Analytics" title="Your numbers" /><Empty title="No attempts yet">Analytics are computed only from your real attempts — practise a few sets and come back.</Empty></div>);
  }
  const attempted = chapters.filter((c) => c.attempts > 0);
  const weakest = [...attempted].filter((c) => c.attempts >= 5).sort((a, b) => (a.accuracy ?? 1) - (b.accuracy ?? 1)).slice(0, 8);
  const mockData = mocks.map((m) => ({ day: m.startedAt.toISOString().slice(5, 10), pct: m.maxScore ? Math.round((100 * (m.score ?? 0)) / m.maxScore) : 0 }));
  const errTotal = errors.reduce((a, e) => a + e.count, 0);
  return (
    <div className="space-y-5">
      <PageHeader kicker="Analytics" title="Your numbers" subtitle="Everything here is computed from your saved attempts. Nothing is estimated or simulated." />
      {recs.length > 0 && <Card title="Recommendations"><ul className="space-y-1.5 text-sm">{recs.map((r, i) => <li key={i} className="flex gap-2"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${r.tone === "red" ? "bg-bad" : r.tone === "yellow" ? "bg-warn" : r.tone === "green" ? "bg-ok" : "bg-info"}`} />{r.href ? <Link href={r.href} className="hover:text-violet">{r.text}</Link> : r.text}</li>)}</ul></Card>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {["MATH", "REASONING", "ENGLISH", "GA"].map((code) => {
          const r = bySubject.find((b) => b.code === code);
          const att = Number(r?.att ?? 0), cor = Number(r?.cor ?? 0), sec = r ? r.ms / 1000 : 0;
          const tgt = s.targetSeconds[code as keyof typeof s.targetSeconds] ?? 60;
          return (
            <div key={code} className="card p-4">
              <div className="flex items-center gap-2 font-medium"><SubjectDot code={code} />{SUBJECT_SHORT[code]}</div>
              {att ? (
                <div className="mt-2 space-y-0.5 text-sm">
                  <div>Accuracy <b>{pct(cor / att)}</b> <span className="text-xs text-muted">({att} graded)</span></div>
                  <div>Avg time <b className={sec > tgt ? "text-warn" : ""}>{sec.toFixed(0)}s</b> <span className="text-xs text-muted">target {tgt}s</span></div>
                  <div className="text-xs text-muted">Guesses right {Number(r!.guess) ? pct(Number(r!.guess_ok) / Number(r!.guess)) : "—"} · sure-but-wrong {Number(r!.hi_wrong)}/{Number(r!.hi)}</div>
                </div>
              ) : <p className="mt-2 text-sm text-faint">No attempts yet.</p>}
            </div>
          );
        })}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Daily accuracy (%) — last 6 weeks"><TrendLine data={trend} x="day" y="accuracy" label="Accuracy" unit="%" domain={[0, 100]} /></Card>
        <Card title="Questions attempted per day"><CountBars data={trend} x="day" y="attempts" label="Attempts" /></Card>
        <Card title="Average seconds per question"><TrendLine data={trend} x="day" y="avgSec" label="Avg time" unit="s" /></Card>
        <Card title="Retention — accuracy on repeat attempts (%)"><TrendLine data={trend} x="day" y="retention" label="Retention" unit="%" domain={[0, 100]} /></Card>
        {mockData.length > 1 && <Card title="Mock raw score (% of max)"><TrendLine data={mockData} x="day" y="pct" label="Raw score" unit="%" domain={[0, 100]} /></Card>}
        <Card title="Why you get questions wrong">
          {errTotal === 0 ? <p className="text-sm text-muted">No error tags yet. Tag the reason after a wrong answer.</p> : (
            <ul className="space-y-1.5 text-sm">{errors.map((e) => (
              <li key={e.category} className="flex items-center gap-2"><span className="w-44 truncate">{e.category.replaceAll("_", " ").toLowerCase()}</span>
                <div className="h-2 flex-1 overflow-hidden rounded bg-panel-2"><div className="h-full rounded bg-crimson" style={{ width: `${(100 * e.count) / errTotal}%` }} /></div><span className="w-8 text-right text-xs">{e.count}</span></li>
            ))}</ul>
          )}
        </Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Weakest chapters (≥5 graded attempts)">
          {weakest.length === 0 ? <p className="text-sm text-muted">Not enough data yet.</p> : (
            <table className="w-full text-sm"><thead className="text-left text-xs text-muted"><tr><th>Chapter</th><th>Accuracy</th><th>Avg</th><th /></tr></thead>
              <tbody>{weakest.map((c) => <tr key={c.id} className="border-t border-line"><td className="py-1.5">{SUBJECT_SHORT[c.subject]} · {c.name}</td><td>{pct(c.accuracy)}</td><td>{c.avgSec?.toFixed(0)}s</td><td><Link prefetch={false} href={`/practice/start?mode=chapter&chapter=${c.id}&status=incorrect&limit=20`} className="text-xs text-violet">drill</Link></td></tr>)}</tbody></table>
          )}
        </Card>
        <Card title="Coverage by chapter">
          <div className="scroll-thin max-h-80 space-y-1 overflow-y-auto pr-1 text-xs">
            {chapters.filter((c) => c.total > 0).map((c) => (
              <div key={c.id} className="flex items-center gap-2" title={`${c.attempted}/${c.total} attempted · ${c.mastered} mastered`}>
                <span className="w-48 truncate">{SUBJECT_SHORT[c.subject]} · {c.name}</span>
                <div className="h-2 flex-1 overflow-hidden rounded bg-panel-2"><div className="h-full bg-violet" style={{ width: `${(100 * c.attempted) / c.total}%` }} /></div>
                <span className="w-20 text-right text-muted">{c.attempted}/{c.total}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

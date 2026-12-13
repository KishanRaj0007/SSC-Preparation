import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Card, PageHeader, pct } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { MockResponse } from "@/lib/mock";
import { plain } from "@/lib/plain";

export const metadata = { title: "Mock analysis" };

type Result = {
  sections: { key: string; name: string; total: number; correct: number; wrong: number; unattempted: number; score: number; max: number; accuracy: number | null; timeSec: number }[];
  topics: { name: string; c: number; w: number; t: number; accuracy: number | null }[];
  strong: string[]; weak: string[]; slowest: { id: string; timeSec: number }[]; negativeLoss: number;
  perQuestion: { id: string; status: string; timeSec: number; marked: boolean }[]; next: string[];
};

export default async function MockResult({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const m = await db.mockAttempt.findFirst({ where: { id, userId: user.id } });
  if (!m) notFound();
  if (!m.submittedAt || !m.result) redirect(`/mocks/${id}`);
  const r = m.result as unknown as Result;
  const resp = m.responses as Record<string, MockResponse>;
  const qs = await db.question.findMany({ where: { id: { in: m.questionIds } }, select: { id: true, code: true, text: true, correctKey: true } });
  const byId = new Map(qs.map((q) => [q.id, q]));
  const prev = await db.mockAttempt.findMany({ where: { userId: user.id, templateId: m.templateId ?? "none", submittedAt: { not: null }, id: { not: m.id } }, orderBy: { startedAt: "desc" }, take: 5, select: { score: true, maxScore: true, startedAt: true } });
  const totalTime = r.sections.reduce((a, s) => a + s.timeSec, 0);
  return (
    <div className="space-y-5">
      <PageHeader kicker="Mock analysis" title={m.title} subtitle={`${m.submittedAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })} · time used ${Math.round(totalTime / 60)} min`} />
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="card p-4"><div className="text-xs text-muted">Raw score</div><div className="text-3xl font-semibold">{m.score}<span className="text-base text-muted"> / {m.maxScore}</span></div><div className="text-[11px] text-faint">Not SSC-normalised. Normalised marks depend on shift difficulty and cannot be computed here.</div></div>
        <div className="card p-4"><div className="text-xs text-muted">Accuracy</div><div className="text-3xl font-semibold">{pct(sum(r, "correct") / Math.max(1, sum(r, "correct") + sum(r, "wrong")))}</div></div>
        <div className="card p-4"><div className="text-xs text-muted">Lost to negative marking</div><div className="text-3xl font-semibold text-bad">−{r.negativeLoss}</div></div>
        <div className="card p-4"><div className="text-xs text-muted">Previous attempts (same template)</div><div className="text-sm">{prev.length ? prev.map((p) => `${p.score}/${p.maxScore}`).join(" · ") : "—"}</div></div>
      </div>
      <Card title="Section-wise">
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead className="text-left text-xs text-muted"><tr><th className="py-1">Section</th><th>Score</th><th>Correct</th><th>Wrong</th><th>Skipped</th><th>Accuracy</th><th>Time</th></tr></thead>
          <tbody>{r.sections.map((s) => <tr key={s.key} className="border-t border-line"><td className="py-1.5">{s.name}</td><td>{s.score}/{s.max}</td><td className="text-ok">{s.correct}</td><td className="text-bad">{s.wrong}</td><td>{s.unattempted}</td><td>{pct(s.accuracy)}</td><td>{Math.round(s.timeSec / 60)} min</td></tr>)}</tbody>
        </table></div>
      </Card>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="What to do next">{r.next.length ? <ul className="list-disc space-y-1 pl-5 text-sm">{r.next.map((n, i) => <li key={i}>{n}</li>)}</ul> : <p className="text-sm text-muted">No major issues detected in this mock.</p>}
          <div className="mt-3 flex flex-wrap gap-1">{r.strong.map((s) => <span key={s} className="chip chip-green">{s}</span>)}{r.weak.map((s) => <span key={s} className="chip chip-red">{s}</span>)}</div></Card>
        <Card title="Topic-wise">
          <ul className="space-y-1 text-sm">{[...r.topics].sort((a, b) => (a.accuracy ?? 2) - (b.accuracy ?? 2)).map((t) => <li key={t.name} className="flex justify-between gap-2"><span className="truncate">{t.name}</span><span className="text-muted">{t.c}✓ {t.w}✗ · {pct(t.accuracy)} · {Math.round(t.t / 1000)}s</span></li>)}</ul>
        </Card>
      </div>
      <Card title="Every question">
        <ul className="divide-y divide-line text-sm">
          {r.perQuestion.map((p, i) => {
            const q = byId.get(p.id);
            return (
              <li key={p.id} className="flex items-center gap-3 py-2">
                <span className="w-8 text-xs text-muted">{i + 1}</span>
                <span className={`chip ${p.status === "correct" ? "chip-green" : p.status === "wrong" ? "chip-red" : ""}`}>{p.status}</span>
                <Link href={`/questions/${p.id}`} className="min-w-0 flex-1 truncate hover:text-violet">{plain(q?.text)}</Link>
                <span className="text-xs text-muted">you {resp[p.id]?.key ? `(${resp[p.id].key})` : "—"} · key ({q?.correctKey}) · {p.timeSec}s{p.marked ? " · marked" : ""}</span>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}

function sum(r: Result, k: "correct" | "wrong") { return r.sections.reduce((a, s) => a + s[k], 0); }

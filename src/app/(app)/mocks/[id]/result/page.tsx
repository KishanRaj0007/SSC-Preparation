import { Keyboard, NotebookPen, RotateCcw, Repeat2, Scale } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { retakeMock } from "@/app/actions/mocks";
import { Card, HowTo, PageHeader, pct } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { MockConfig, MockResponse, MockResult } from "@/lib/mock";
import { plain } from "@/lib/plain";

export const metadata = { title: "Mock analysis" };

export default async function MockResultPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ solutions?: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const m = await db.mockAttempt.findFirst({ where: { id, userId: user.id } });
  if (!m) notFound();
  if (!m.submittedAt || !m.result) redirect(`/mocks/${id}`);
  const s = settingsOf(user);
  const r = m.result as unknown as MockResult;
  const cfg = m.config as unknown as MockConfig;
  const resp = m.responses as Record<string, MockResponse>;
  const re = m.reattempt as { answers: Record<string, string | null>; recovered: number; correct: number; tried: number } | null;
  const [qs, errorsTagged, prev, typing] = await Promise.all([
    db.question.findMany({ where: { id: { in: m.questionIds } }, select: { id: true, code: true, text: true, correctKey: true } }),
    db.errorEntry.count({ where: { userId: user.id, mockAttemptId: m.id } }),
    db.mockAttempt.findMany({ where: { userId: user.id, kind: m.kind, submittedAt: { not: null }, id: { not: m.id }, retakeOf: null }, orderBy: { startedAt: "desc" }, take: 5, select: { id: true, title: true, score: true, maxScore: true } }),
    cfg.includeDest ? db.typingResult.findFirst({ where: { userId: user.id, mockAttemptId: m.id } }) : null,
  ]);
  const byId = new Map(qs.map((q) => [q.id, q]));
  const totalTime = r.sections.reduce((a, x) => a + x.timeSec, 0);
  const wrongOrSkipped = r.perQuestion.filter((p) => p.status !== "correct").length;
  const showSolutions = !!re || sp.solutions === "1";
  // target: the user's Tier-II target (340/390 by default) scaled to each section's maximum
  const ratio = s.targetScore / 390;
  const isQual = (subj: string) => subj === "COMPUTER";
  const scored = r.sections.filter((x) => !isQual(x.subject));
  const max = scored.reduce((a, x) => a + x.max, 0);
  const sc = scored.reduce((a, x) => a + x.score, 0);
  const ego = r.perQuestion.filter((p) => p.ego);

  return (
    <div className="space-y-5">
      <PageHeader kicker="Mock analysis" title={m.title} subtitle={`${m.submittedAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })} · time used ${Math.round(totalTime / 60)} min${m.attemptNo > 1 ? ` · attempt ${m.attemptNo} (the first attempt is kept separately)` : ""}`}
        actions={<div className="flex flex-wrap gap-2">
          <form action={retakeMock}><input type="hidden" name="id" value={m.id} /><button className="btn btn-ghost btn-sm"><Repeat2 size={15} /> Retake</button></form>
          <Link href={`/mocks/compare?ids=${m.id}${prev[0] ? `&ids=${prev[0].id}` : ""}`} className="btn btn-ghost btn-sm"><Scale size={15} /> Compare</Link>
        </div>} />
      <HowTo title="How to read this analysis" items={[
        "Raw score uses the mock's marking (+2/−0.5 Tier-I, +3/−1 Tier-II). It is not SSC-normalised.",
        `Each section is compared with your target, scaled from ${s.targetScore}/390 (change it in Settings → Targets).`,
        "Ego traps are questions you got right but in over twice the target time: they cost marks elsewhere.",
        "Wrong answers have already been added to the Error Notebook, tagged with this mock's name, so you can triage them there.",
        "Before you look at the solutions, re-attempt your wrong and skipped questions without a clock. It shows which misses were pressure and which were gaps.",
      ]} />

      {!re && wrongOrSkipped > 0 && (
        <div className="card flex flex-wrap items-center gap-3 border-violet/40 p-4">
          <RotateCcw className="text-violet" size={18} />
          <div className="min-w-0 flex-1 text-sm"><b>Two-pass review:</b> re-attempt your {wrongOrSkipped} wrong and skipped questions before seeing any answer.</div>
          <Link href={`/mocks/${m.id}/reattempt`} className="btn btn-violet btn-sm">Re-attempt now</Link>
          {!showSolutions && <Link href={`/mocks/${m.id}/result?solutions=1`} className="btn btn-ghost btn-sm">Skip, show solutions</Link>}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Stat label="Raw score" value={<>{m.score}<span className="text-base text-muted"> / {m.maxScore}</span></>} sub="Not SSC-normalised" />
        <Stat label="Vs target" value={<span className={sc >= max * ratio ? "text-ok" : "text-bad"}>{sc - Math.round(max * ratio) >= 0 ? "+" : ""}{Math.round((sc - max * ratio) * 10) / 10}</span>} sub={`target ${Math.round(max * ratio)} of ${max} (scored sections)`} />
        <Stat label="Accuracy" value={pct(sum(r, "correct") / Math.max(1, sum(r, "correct") + sum(r, "wrong")))} />
        <Stat label="Lost to negative marking" value={<span className="text-bad">−{r.negativeLoss}</span>} />
        <Stat label="Ego traps" value={<span className="text-warn">{ego.length}</span>} sub={ego.length ? `${Math.round((r.egoSec ?? 0) / 60)} min over target` : "none"} />
      </div>

      {re && <div className="card p-4 text-sm"><b>Re-attempt result:</b> {re.correct} of {re.tried} right on the second pass, worth <b className="text-ok">+{re.recovered}</b> marks if you had got them in the exam. Those were pressure errors; the rest are concept gaps.</div>}

      <Card title="Section-wise">
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead className="text-left text-xs text-muted"><tr><th className="py-1">Section</th><th>Score</th><th>Target</th><th>Correct</th><th>Wrong</th><th>Skipped</th><th>Marked</th><th>−ve lost</th><th>Accuracy</th><th>Time</th></tr></thead>
          <tbody>{r.sections.map((x) => {
            const t = Math.round(x.max * ratio);
            return <tr key={x.key} className="border-t border-line">
              <td className="py-1.5">{x.name}{isQual(x.subject) && <span className="chip ml-1">qualifying</span>}</td>
              <td className={isQual(x.subject) ? "" : x.score >= t ? "text-ok" : "text-bad"}>{x.score}/{x.max}</td><td className="text-muted">{isQual(x.subject) ? "—" : t}</td>
              <td className="text-ok">{x.correct}</td><td className="text-bad">{x.wrong}</td><td>{x.unattempted}</td><td>{x.marked ?? "—"}</td><td className="text-bad">{x.negLoss ?? "—"}</td><td>{pct(x.accuracy)}</td>
              <td>{Math.round(x.timeSec / 60)}{x.minutes ? `/${x.minutes}` : ""} min</td></tr>;
          })}</tbody>
        </table></div>
        {r.sections.some((x) => isQual(x.subject)) && <p className="mt-2 text-xs text-muted">Computer (Section III) is qualifying in Tier-II: it is not added to the merit total. Check the official notice for the qualifying marks.</p>}
      </Card>

      <div className="grid gap-3 md:grid-cols-2">
        <Link href={`/errors?mock=${m.id}`} className="card flex items-center gap-3 p-4 hover:border-violet/50"><NotebookPen className="text-violet" /><div><div className="font-medium">Triage {errorsTagged} mistakes in the Error Notebook</div><div className="text-xs text-muted">Already added, tagged &quot;{m.title}&quot;. Give each one a reason and a fix note.</div></div></Link>
        {cfg.includeDest && (
          <Link href={`/typing?mock=${m.id}`} className="card flex items-center gap-3 p-4 hover:border-violet/50"><Keyboard className="text-violet" /><div><div className="font-medium">{typing ? `DEST done: ${typing.keystrokes} key depressions, ${pct(typing.accuracy)} accuracy` : "Take the DEST typing test (15 min)"}</div><div className="text-xs text-muted">Optional, qualifying.</div></div></Link>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="What to do next">{r.next.length ? <ul className="list-disc space-y-1 pl-5 text-sm">{r.next.map((n, i) => <li key={i}>{n}</li>)}</ul> : <p className="text-sm text-muted">No major issues detected in this mock.</p>}
          <div className="mt-3 flex flex-wrap gap-1">{r.strong.map((x) => <span key={x} className="chip chip-green">{x}</span>)}{r.weak.map((x) => <span key={x} className="chip chip-red">{x}</span>)}</div>
          {prev.length > 0 && <p className="mt-3 text-xs text-muted">Earlier {m.kind} mocks: {prev.map((p) => `${p.score}/${p.maxScore}`).join(" · ")}</p>}</Card>
        <Card title="Topic-wise">
          <ul className="space-y-1 text-sm">{[...r.topics].sort((a, b) => (a.accuracy ?? 2) - (b.accuracy ?? 2)).map((t) => <li key={t.name} className="flex justify-between gap-2"><span className="truncate">{t.name}</span><span className="text-muted">{t.c}✓ {t.w}✗ · {pct(t.accuracy)} · {Math.round(t.t / 1000)}s</span></li>)}</ul>
        </Card>
      </div>
      {cfg.blueprintNote && <p className="text-xs text-muted">{cfg.blueprintNote}</p>}
      <Card title={`Every question${showSolutions ? "" : " (answers hidden until you re-attempt or skip)"}`}>
        <ul className="divide-y divide-line text-sm">
          {r.perQuestion.map((p, i) => {
            const q = byId.get(p.id);
            return (
              <li key={p.id} className="flex flex-wrap items-center gap-3 py-2">
                <span className="w-8 text-xs text-muted">{i + 1}</span>
                <span className={`chip ${p.status === "correct" ? "chip-green" : p.status === "wrong" ? "chip-red" : ""}`}>{p.status}</span>
                {p.ego && <span className="chip chip-yellow">ego trap</span>}
                {showSolutions ? <Link href={`/questions/${p.id}`} className="min-w-0 flex-1 truncate hover:text-violet">{plain(q?.text)}</Link> : <span className="min-w-0 flex-1 truncate text-muted">{plain(q?.text)}</span>}
                <span className="text-xs text-muted">you {resp[p.id]?.key ? `(${resp[p.id].key})` : "—"}{showSolutions ? ` · key (${q?.correctKey})` : ""} · {p.timeSec}s{p.target ? `/${p.target}s` : ""} · {p.visits ?? 1} visit{(p.visits ?? 1) === 1 ? "" : "s"}{p.marked ? " · marked" : ""}{re?.answers[p.id] !== undefined ? ` · 2nd pass ${re.answers[p.id] ?? "—"}` : ""}</span>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return <div className="card p-4"><div className="text-xs text-muted">{label}</div><div className="text-3xl font-semibold">{value}</div>{sub && <div className="text-[11px] text-faint">{sub}</div>}</div>;
}
function sum(r: MockResult, k: "correct" | "wrong") { return r.sections.reduce((a, s) => a + s[k], 0); }

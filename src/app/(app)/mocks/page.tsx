import { Timer, Trophy } from "lucide-react";
import Link from "next/link";
import { saveTemplateConfig, startCustomMock, startTemplateMock } from "@/app/actions/mocks";
import { Card, PageHeader, SUBJECT_SHORT } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { MockConfig } from "@/lib/mock";

export const metadata = { title: "Mock tests" };

export default async function MocksPage({ searchParams }: { searchParams: Promise<{ error?: string; edit?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const [templates, history, chapters, usable] = await Promise.all([
    db.mockTemplate.findMany({ orderBy: [{ official: "desc" }, { createdAt: "asc" }] }),
    db.mockAttempt.findMany({ where: { userId: user.id }, orderBy: { startedAt: "desc" }, take: 20 }),
    db.chapter.findMany({ orderBy: [{ subject: { order: "asc" } }, { order: "asc" }], select: { id: true, name: true, subject: { select: { code: true } } } }),
    db.$queryRaw<{ code: string; n: bigint }[]>`SELECT s.code, count(*) n FROM "Question" q JOIN "Subject" s ON s.id=q."subjectId"
      WHERE q."correctKey" IS NOT NULL AND q."duplicateOfId" IS NULL AND q."answerStatus" NOT IN ('NEEDS_REVIEW','UNRESOLVED') AND q."optionsStatus" <> 'NEEDS_REVIEW' AND q."textStatus" <> 'UNRESOLVED' GROUP BY 1`,
  ]);
  const avail = (c: string) => Number(usable.find((u) => u.code === c)?.n ?? 0);
  return (
    <div className="space-y-5">
      <PageHeader kicker="Exam simulation" title="Mock tests" subtitle={<>Mocks only use questions with a trusted answer key. Usable now: {Object.entries(SUBJECT_SHORT).map(([k, v]) => `${v} ${avail(k)}`).join(" · ")}. Scores shown are <b>raw scores</b>, not SSC-normalised marks.</>} />
      {sp.error && <div className="card border-bad/40 p-3 text-sm text-bad">{sp.error}</div>}
      <div className="grid gap-4 md:grid-cols-2">
        {templates.map((t) => {
          const cfg = t.config as unknown as MockConfig;
          const total = cfg.sections.reduce((a, s) => a + s.count, 0);
          const maxM = cfg.sections.reduce((a, s) => a + s.count * s.marks, 0);
          const short = cfg.sections.filter((s) => avail(s.subject) < s.count);
          return (
            <div key={t.id} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <div><div className="font-medium">{t.name}</div><div className="text-xs text-muted">{total} Q · {cfg.durationMin} min · max {maxM} · {cfg.sections.map((s) => `+${s.marks}/−${s.negative}`)[0]}</div></div>
                {t.official && <span className="chip chip-violet">official pattern</span>}
              </div>
              {t.sourceNote && <p className="mt-2 text-xs text-muted">{t.sourceNote}</p>}
              <div className="mt-2 flex flex-wrap gap-1">{cfg.sections.map((s) => <span key={s.key} className={`chip ${avail(s.subject) < s.count ? "chip-yellow" : ""}`}>{s.name} {s.count}</span>)}</div>
              {short.length > 0 && <p className="mt-2 text-xs text-warn">Not enough verified questions yet for: {short.map((s) => SUBJECT_SHORT[s.subject]).join(", ")} — the mock will be shorter than the real exam.</p>}
              <div className="mt-3 flex gap-2">
                <form action={startTemplateMock}><input type="hidden" name="templateId" value={t.id} /><button className="btn btn-primary btn-sm"><Timer className="h-4 w-4" /> Start</button></form>
                {user.role === "OWNER" && <Link href={sp.edit === t.id ? "/mocks" : `/mocks?edit=${t.id}`} className="btn btn-ghost btn-sm">{sp.edit === t.id ? "Close" : "Edit config"}</Link>}
              </div>
              {sp.edit === t.id && (
                <form action={saveTemplateConfig} className="mt-3 space-y-2">
                  <input type="hidden" name="id" value={t.id} />
                  <p className="text-xs text-muted">Update this when SSC publishes a new notification. Fields: durationMin, sections[key,name,subject,count,marks,negative,group?], groups[key,name,minutes]?, selection.</p>
                  <textarea name="config" rows={12} defaultValue={JSON.stringify(cfg, null, 2)} className="textarea font-mono text-xs" />
                  <input name="sourceNote" defaultValue={t.sourceNote} className="input text-sm" />
                  <button className="btn btn-violet btn-sm">Save template</button>
                </form>
              )}
            </div>
          );
        })}
      </div>
      <Card title="Custom / chapter mock">
        <form action={startCustomMock} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-4">
            {Object.entries(SUBJECT_SHORT).map(([k, v]) => <label key={k}><span className="label">{v} questions</span><input type="number" name={`count_${k}`} min={0} max={200} defaultValue={k === "GA" ? 25 : 0} className="input" /></label>)}
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <label><span className="label">Duration (min)</span><input type="number" name="duration" defaultValue={15} min={1} max={300} className="input" /></label>
            <label><span className="label">Marks per correct</span><input type="number" step="0.25" name="marks" defaultValue={3} className="input" /></label>
            <label><span className="label">Negative per wrong</span><input type="number" step="0.25" name="negative" defaultValue={1} className="input" /></label>
            <label><span className="label">Selection</span><select name="selection" className="input"><option value="unattempted-first">Unattempted first</option><option value="weak-first">Weak first</option><option value="random">Random</option></select></label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label><span className="label">Limit to one chapter (optional)</span><select name="chapter" className="input"><option value="">Whole subject</option>{chapters.map((c) => <option key={c.id} value={c.id}>{SUBJECT_SHORT[c.subject.code]} — {c.name}</option>)}</select></label>
            <label><span className="label">Name</span><input name="name" defaultValue="Custom mock" className="input" /></label>
          </div>
          <div className="flex items-center gap-4"><label className="flex items-center gap-2 text-sm"><input type="checkbox" name="save" /> Save as template</label><button className="btn btn-primary ml-auto">Start custom mock</button></div>
        </form>
      </Card>
      <Card title={<span className="flex items-center gap-2"><Trophy className="h-4 w-4" /> History</span>}>
        {history.length === 0 ? <p className="text-sm text-muted">No mocks taken yet.</p> : (
          <ul className="divide-y divide-line text-sm">
            {history.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 py-2">
                <div><div>{m.title}</div><div className="text-xs text-muted">{m.startedAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</div></div>
                {m.submittedAt ? <Link href={`/mocks/${m.id}/result`} className="font-medium hover:text-violet">{m.score} / {m.maxScore} <span className="text-xs text-muted">raw</span></Link>
                  : <Link href={`/mocks/${m.id}`} className="btn btn-ghost btn-sm">{Date.now() > m.deadlineAt.getTime() ? "Submit / view" : "Resume"}</Link>}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

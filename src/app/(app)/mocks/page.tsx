import { Keyboard, Lock, Scale, Timer, Trash2, Trophy, Zap } from "lucide-react";
import Link from "next/link";
import { deleteMockAttempt, deleteTemplate, saveTemplateConfig, startCustomMock, startFullMock, startTemplateMock } from "@/app/actions/mocks";
import { MultiSelect } from "@/components/multi-select";
import { TextFilter } from "@/components/text-filter";
import { Card, HowTo, PageHeader, SUBJECT_SHORT } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { FULL_KINDS, KIND_LABEL, MockConfig } from "@/lib/mock";
import { SQL_UNVERIFIED, sqlTextOk } from "@/lib/text-status";

export const metadata = { title: "Mock tests" };

const TABS = [["start", "Start a mock"], ["templates", "Templates"], ["history", "History"]] as const;

export default async function MocksPage({ searchParams }: { searchParams: Promise<{ error?: string; edit?: string; tab?: string; kind?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const tab = sp.tab ?? "start";
  const [templates, history, chapters, patterns, usable, seqs, years] = await Promise.all([
    db.mockTemplate.findMany({ where: { OR: [{ userId: null }, { userId: user.id }] }, orderBy: [{ official: "desc" }, { createdAt: "asc" }] }),
    db.mockAttempt.findMany({ where: { userId: user.id, ...(sp.kind ? { kind: sp.kind } : {}) }, orderBy: { startedAt: "desc" }, take: 100, select: { id: true, title: true, kind: true, startedAt: true, submittedAt: true, deadlineAt: true, score: true, maxScore: true, retakeOf: true, attemptNo: true } }),
    db.chapter.findMany({ orderBy: [{ subject: { order: "asc" } }, { order: "asc" }], select: { id: true, name: true, subject: { select: { code: true } } } }),
    db.pattern.findMany({ where: { parentId: null }, orderBy: [{ subject: { order: "asc" } }, { name: "asc" }], select: { id: true, name: true, subject: { select: { code: true } } } }),
    db.$queryRaw<{ code: string; n: bigint; bad: bigint }[]>`SELECT s.code, count(*) FILTER (WHERE true ${sqlTextOk(settingsOf(user).skipUnverified)}) n, count(*) FILTER (WHERE ${SQL_UNVERIFIED}) bad FROM "Question" q JOIN "Subject" s ON s.id=q."subjectId"
      WHERE q."correctKey" IS NOT NULL AND q."duplicateOfId" IS NULL AND q."answerStatus" NOT IN ('NEEDS_REVIEW','UNRESOLVED') AND q."optionsStatus" <> 'NEEDS_REVIEW' AND q."textStatus" <> 'UNRESOLVED' GROUP BY 1`,
    db.mockAttempt.groupBy({ by: ["kind"], where: { userId: user.id, retakeOf: null, kind: { in: FULL_KINDS } }, _max: { seq: true } }),
    db.question.groupBy({ by: ["examYear"], where: { examYear: { not: null } }, orderBy: { examYear: "desc" } }),
  ]);
  const avail = (c: string) => Number(usable.find((u) => u.code === c)?.n ?? 0);
  const nextSeq = (k: string) => (seqs.find((s) => s.kind === k)?._max.seq ?? 0) + 1;
  const official = templates.filter((t) => t.official);
  const presets = templates.filter((t) => !t.official && !t.userId);
  const mine = templates.filter((t) => t.userId === user.id);
  const yearList = years.map((y) => y.examYear!);
  const inProgress = history.find((m) => !m.submittedAt && m.deadlineAt.getTime() > Date.now() - 60_000);

  return (
    <div className="space-y-5">
      <PageHeader kicker="Exam simulation" title="Mock tests" subtitle={<>Mocks use only questions with a trusted answer key. Usable now: {Object.entries(SUBJECT_SHORT).map(([k, v]) => `${v} ${avail(k)}`).join(" · ")}. Scores are <b>raw</b>, not SSC-normalised.</>}
        actions={<div className="flex gap-2"><Link href="/mocks/compare" className="btn btn-ghost btn-sm"><Scale size={15} /> Compare</Link><Link href="/typing" className="btn btn-ghost btn-sm"><Keyboard size={15} /> DEST typing</Link></div>} />
      <HowTo items={[
        <><b>One-click full mocks</b> are named Tier-I Mock test 1, 2, 3… Each one takes fresh questions: a question used in any full mock is never repeated in another.</>,
        <><b>2026 pattern (sectional lock):</b> every section has its own timer (Tier-I 15 min each). Sections come in a fixed order, you cannot go back, and unused time is lost. Official mocks cannot be paused; custom drills can.</>,
        <><b>Blueprint:</b> chapters are sampled in proportion to how often they appear in real CGL papers in this bank.</>,
        <><b>After submitting:</b> re-attempt wrong and skipped questions before the solutions, see your score against your target, ego traps and negative-mark losses. Wrong answers go to the Error Notebook tagged with the mock name.</>,
        <><b>Retake</b> repeats the same paper as a separate attempt; the first score is kept. <b>Compare</b> shows two or more mocks side by side.</>,
      ]} />
      {sp.error && <div className="card border-bad/40 p-3 text-sm text-bad">{sp.error}</div>}
      {inProgress && <div className="card flex items-center gap-3 border-violet/40 p-3 text-sm"><Timer size={16} className="text-violet" /><span className="flex-1">In progress: <b>{inProgress.title}</b></span><Link href={`/mocks/${inProgress.id}`} className="btn btn-violet btn-sm">Resume</Link></div>}

      <TextFilter n={usable.reduce((a, u) => a + Number(u.bad), 0)} where="that mocks can use" />

      <div className="flex gap-1 border-b hairline">
        {TABS.map(([k, l]) => <Link key={k} href={`/mocks?tab=${k}`} className={`-mb-px border-b-2 px-3 py-2 text-sm ${tab === k ? "border-violet text-fg" : "border-transparent text-muted hover:text-fg"}`}>{l}</Link>)}
      </div>

      {tab === "start" && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {(["tier1", "tier2"] as const).map((k) => {
              const t = official.find((x) => x.kind === k);
              const cfg = t?.config as unknown as MockConfig | undefined;
              return (
                <div key={k} className="card p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div><div className="text-xs uppercase tracking-wider text-muted">Full mock · 2026 pattern</div><div className="font-display text-xl">{KIND_LABEL[k]} Mock test {nextSeq(k)}</div></div>
                    {cfg?.sectionLock && <span className="chip chip-violet"><Lock size={11} /> sectional lock</span>}
                  </div>
                  {cfg && <p className="mt-2 text-xs text-muted">{cfg.sections.map((s) => `${s.name.replace(/ \(.*\)/, "")} ${s.count}Q/${s.minutes ?? "—"}m`).join(" · ")}{cfg.includeDest ? " · DEST 15m (optional)" : ""}</p>}
                  {t?.sourceNote && <p className="mt-1 text-[11px] text-faint">{t.sourceNote}</p>}
                  <form action={startFullMock} className="mt-3"><input type="hidden" name="kind" value={k} /><button className="btn btn-primary"><Zap size={16} /> Start {KIND_LABEL[k]} mock</button></form>
                </div>
              );
            })}
          </div>
          <Card title="Speed presets and drills">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {presets.map((t) => {
                const cfg = t.config as unknown as MockConfig;
                return (
                  <form key={t.id} action={startTemplateMock} className="card-flat flex items-center gap-3 p-3">
                    <input type="hidden" name="templateId" value={t.id} />
                    <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{t.name}</div><div className="text-[11px] text-muted">{cfg.sections.reduce((a, s) => a + s.count, 0)} Q · {cfg.durationMin} min{cfg.selection === "errors" ? " · your red/yellow errors" : ""}</div></div>
                    <button className="btn btn-ghost btn-sm"><Timer size={14} /> Start</button>
                  </form>
                );
              })}
            </div>
          </Card>
          <Card title="Custom mock builder">
            <form action={startCustomMock} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-5">
                {Object.entries(SUBJECT_SHORT).map(([k, v]) => <label key={k}><span className="label">{v} questions</span><input type="number" name={`count_${k}`} min={0} max={200} defaultValue={k === "GA" ? 25 : 0} className="input" /></label>)}
              </div>
              <div className="grid gap-3 sm:grid-cols-4">
                <label><span className="label">Duration (min, without lock)</span><input type="number" name="duration" defaultValue={15} min={1} max={300} className="input" /></label>
                <label><span className="label">Marks per correct</span><input type="number" step="0.25" name="marks" defaultValue={3} className="input" /></label>
                <label><span className="label">Negative per wrong</span><input type="number" step="0.25" name="negative" defaultValue={1} className="input" /></label>
                <label><span className="label">Question pool</span><select name="selection" className="input">
                  <option value="unattempted-first">Unattempted first</option><option value="random">Random</option><option value="recent">Recent papers (2022 onwards)</option>
                  <option value="errors">Error Notebook (red / yellow)</option><option value="weak-first">Weak first</option><option value="slow">Ego-trap / slow questions</option><option value="bookmarked">Bookmarked</option>
                </select></label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div><span className="label">Chapters (several allowed)</span><MultiSelect name="chapter" placeholder="Whole subject" options={chapters.map((c) => ({ value: c.id, label: c.name, group: SUBJECT_SHORT[c.subject.code] }))} /></div>
                <div><span className="label">Patterns</span><MultiSelect name="pattern" placeholder="Any pattern" options={patterns.map((p) => ({ value: p.id, label: p.name, group: SUBJECT_SHORT[p.subject.code] }))} /></div>
                <div><span className="label">Tier</span><MultiSelect name="tier" placeholder="Tier-I & Tier-II" options={[{ value: "1", label: "Tier-I" }, { value: "2", label: "Tier-II" }]} /></div>
                <div className="flex items-end gap-1.5">
                  <label className="flex-1"><span className="label">From year</span><select name="yearFrom" className="input"><option value="">Any</option>{[...yearList].reverse().map((y) => <option key={y}>{y}</option>)}</select></label>
                  <label className="flex-1"><span className="label">To year</span><select name="yearTo" className="input"><option value="">Any</option>{yearList.map((y) => <option key={y}>{y}</option>)}</select></label>
                </div>
              </div>
              <div className="rounded-lg border hairline p-3">
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="sectionLock" /> Sectional lock: each subject gets its own timer, fixed order, no going back</label>
                <div className="mt-2 grid gap-2 sm:grid-cols-5">{Object.entries(SUBJECT_SHORT).map(([k, v]) => <label key={k} className="text-xs"><span className="text-muted">{v} minutes</span><input type="number" name={`min_${k}`} min={1} max={120} defaultValue={{ MATH: 30, REASONING: 30, ENGLISH: 40, GA: 20, COMPUTER: 15 }[k]} className="input !py-1" /></label>)}</div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2"><label><span className="label">Name</span><input name="name" defaultValue="Custom mock" className="input" /></label></div>
              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="blueprint" /> Blueprint (chapter weightage)</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="noPause" /> No pause</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="save" /> Save as my template</label>
                <button className="btn btn-primary ml-auto">Start custom mock</button>
              </div>
            </form>
          </Card>
        </>
      )}

      {tab === "templates" && (
        <div className="grid gap-4 md:grid-cols-2">
          {[...official, ...presets, ...mine].map((t) => {
            const cfg = t.config as unknown as MockConfig;
            const total = cfg.sections.reduce((a, s) => a + s.count, 0);
            const maxM = cfg.sections.reduce((a, s) => a + s.count * s.marks, 0);
            const canEdit = t.userId === user.id || user.role === "OWNER";
            return (
              <div key={t.id} className="card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div><div className="font-medium">{t.name}</div><div className="text-xs text-muted">{total} Q · {cfg.durationMin} min · max {maxM}</div></div>
                  <span className={`chip ${t.official ? "chip-violet" : t.userId ? "chip-info" : ""}`}>{t.official ? "official pattern" : t.userId ? "mine" : "preset"}</span>
                </div>
                {t.sourceNote && <p className="mt-2 text-xs text-muted">{t.sourceNote}</p>}
                <div className="mt-2 flex flex-wrap gap-1">{cfg.sections.map((s) => <span key={s.key} className={`chip ${avail(s.subject) < s.count ? "chip-yellow" : ""}`}>{s.name} {s.count}{s.minutes ? ` · ${s.minutes}m` : ""}</span>)}</div>
                <div className="mt-3 flex gap-2">
                  <form action={startTemplateMock}><input type="hidden" name="templateId" value={t.id} /><button className="btn btn-primary btn-sm"><Timer className="h-4 w-4" /> Launch</button></form>
                  {canEdit && <Link href={sp.edit === t.id ? "/mocks?tab=templates" : `/mocks?tab=templates&edit=${t.id}`} className="btn btn-ghost btn-sm">{sp.edit === t.id ? "Close" : "Edit"}</Link>}
                  {canEdit && !t.official && <form action={deleteTemplate}><input type="hidden" name="id" value={t.id} /><button className="btn btn-ghost btn-sm text-bad"><Trash2 size={14} /> Delete</button></form>}
                </div>
                {sp.edit === t.id && (
                  <form action={saveTemplateConfig} className="mt-3 space-y-2">
                    <input type="hidden" name="id" value={t.id} />
                    <input name="name" defaultValue={t.name} className="input text-sm" />
                    <p className="text-xs text-muted">Fields: durationMin, sectionLock, noPause, blueprint, includeDest, selection, sections[key, name, subject, count, marks, negative, minutes].</p>
                    <textarea name="config" rows={12} defaultValue={JSON.stringify({ ...cfg, layout: undefined, warnings: undefined }, null, 2)} className="textarea font-mono text-xs" />
                    <input name="sourceNote" defaultValue={t.sourceNote} className="input text-sm" />
                    <button className="btn btn-violet btn-sm">Save template</button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === "history" && (
        <Card title={<span className="flex items-center gap-2"><Trophy className="h-4 w-4" /> History</span>}
          action={<div className="flex flex-wrap gap-1">{[["", "All"], ["tier1", "Tier-I"], ["tier2", "Tier-II"], ["sectional", "Sectional"], ["custom", "Custom"], ["errors", "Error"], ["retake", "Retakes"]].map(([k, l]) => <Link key={k} href={`/mocks?tab=history${k ? `&kind=${k}` : ""}`} className={`chip ${(sp.kind ?? "") === k ? "chip-violet" : ""}`}>{l}</Link>)}</div>}>
          {history.length === 0 ? <p className="text-sm text-muted">No mocks here yet.</p> : (
            <ul className="divide-y divide-line text-sm">
              {history.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0"><div className="truncate">{m.title} {m.retakeOf && <span className="chip">attempt {m.attemptNo}</span>}</div><div className="text-xs text-muted">{KIND_LABEL[m.kind] ?? m.kind} · {m.startedAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</div></div>
                  <div className="flex items-center gap-2">
                    {m.submittedAt ? <Link href={`/mocks/${m.id}/result`} className="font-medium hover:text-violet">{m.score} / {m.maxScore} <span className="text-xs text-muted">analysis →</span></Link>
                      : <Link href={`/mocks/${m.id}`} className="btn btn-ghost btn-sm">{Date.now() > m.deadlineAt.getTime() ? "Submit / view" : "Resume"}</Link>}
                    <form action={deleteMockAttempt}><input type="hidden" name="id" value={m.id} /><button className="text-faint hover:text-bad" title="Delete this mock from history (its answers stay in your attempt log)"><Trash2 size={14} /></button></form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}


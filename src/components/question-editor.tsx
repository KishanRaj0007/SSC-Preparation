"use client";
import { useActionState } from "react";
import { saveQuestion } from "@/app/actions/content";

const STATUSES = ["MISSING", "EXTRACTED", "VERIFIED_PDF", "EXTERNAL", "GENERATED", "VERIFIED", "NEEDS_REVIEW", "UNRESOLVED"];

export type EditableQuestion = {
  id: string; text: string; options: { key: string; text: string }[]; correctKey: string | null; answerNote: string | null;
  solution: string | null; shortMethod: string | null; altSolution: string | null; hint: string | null; difficulty: number | null;
  textStatus: string; optionsStatus: string; answerStatus: string; solutionStatus: string; sourceStatus: string; reviewNote: string | null;
};

/** Manual correction form. Saving marks a changed solution as origin "manual" so the worker never overwrites it. */
export function QuestionEditor({ q }: { q: EditableQuestion }) {
  const [state, action, pending] = useActionState(saveQuestion, null as null | { error?: string; ok?: string });
  const status = (name: keyof EditableQuestion, label: string) => (
    <label className="block text-xs"><span className="label">{label}</span>
      <select name={name} defaultValue={String(q[name])} className="input !py-1.5">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
    </label>
  );
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={q.id} />
      <label className="block"><span className="label">Question text (original)</span><textarea name="text" defaultValue={q.text} rows={5} className="textarea font-mono text-sm" /></label>
      <label className="block"><span className="label">Options — one per line as <code>key | text</code></span>
        <textarea name="options" defaultValue={q.options.map((o) => `${o.key} | ${o.text}`).join("\n")} rows={4} className="textarea font-mono text-sm" /></label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block"><span className="label">Correct key</span><input name="correctKey" defaultValue={q.correctKey ?? ""} className="input" placeholder="blank = unknown" /></label>
        <label className="block sm:col-span-2"><span className="label">Answer note</span><input name="answerNote" defaultValue={q.answerNote ?? ""} className="input" /></label>
      </div>
      <label className="block"><span className="label">Detailed solution (markdown + $KaTeX$)</span><textarea name="solution" defaultValue={q.solution ?? ""} rows={7} className="textarea text-sm" /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block"><span className="label">Short method / trick</span><textarea name="shortMethod" defaultValue={q.shortMethod ?? ""} rows={3} className="textarea text-sm" /></label>
        <label className="block"><span className="label">Alternative solution</span><textarea name="altSolution" defaultValue={q.altSolution ?? ""} rows={3} className="textarea text-sm" /></label>
        <label className="block"><span className="label">Hint (shown before answering)</span><input name="hint" defaultValue={q.hint ?? ""} className="input" /></label>
        <label className="block"><span className="label">Difficulty 1–5</span><input name="difficulty" type="number" min={1} max={5} defaultValue={q.difficulty ?? ""} className="input" /></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-5">
        {status("textStatus", "Text")}{status("optionsStatus", "Options")}{status("answerStatus", "Answer")}{status("solutionStatus", "Solution")}{status("sourceStatus", "Source")}
      </div>
      <label className="block"><span className="label">Review note</span><input name="reviewNote" defaultValue={q.reviewNote ?? ""} className="input" /></label>
      <div className="flex items-center gap-3">
        <button disabled={pending} className="btn btn-primary">{pending ? "Saving…" : "Save corrections"}</button>
        {state?.error && <span className="text-sm text-bad">{state.error}</span>}
        {state?.ok && <span className="text-sm text-ok">{state.ok}</span>}
      </div>
    </form>
  );
}

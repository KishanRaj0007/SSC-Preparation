"use client";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { saveTheory } from "@/app/actions/content";

const KINDS = ["CONCEPT", "FORMULA", "RULE", "SHORTCUT", "FACT", "EXCEPTION", "MISTAKE", "CONFUSABLE", "VOCAB"];

export function TheoryForm({ item }: { item?: { id: string; subject: string; kind: string; title: string; body: string; example: string; recallPrompt: string; sourceNote: string; verified: boolean; timeSensitive: boolean; asOf: string } }) {
  const [state, action, pending] = useActionState(saveTheory, null as null | { error?: string; ok?: string; slug?: string });
  const router = useRouter();
  useEffect(() => { if (state?.slug) router.push(`/theory/${state.slug}`); }, [state, router]);
  return (
    <form action={action} className="space-y-3">
      {item && <input type="hidden" name="id" value={item.id} />}
      <div className="grid gap-3 sm:grid-cols-3">
        <label><span className="label">Subject</span><select name="subject" defaultValue={item?.subject ?? "MATH"} className="input">{["MATH", "REASONING", "ENGLISH", "GA"].map((s) => <option key={s}>{s}</option>)}</select></label>
        <label><span className="label">Kind</span><select name="kind" defaultValue={item?.kind ?? "FORMULA"} className="input">{KINDS.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label><span className="label">As of (for time-sensitive facts)</span><input type="date" name="asOf" defaultValue={item?.asOf} className="input" /></label>
      </div>
      <label className="block"><span className="label">Title</span><input name="title" required defaultValue={item?.title} className="input" /></label>
      <label className="block"><span className="label">Body (markdown, $\LaTeX$ supported)</span><textarea name="body" required rows={8} defaultValue={item?.body} className="textarea font-mono text-sm" /></label>
      <label className="block"><span className="label">Worked example</span><textarea name="example" rows={4} defaultValue={item?.example} className="textarea font-mono text-sm" /></label>
      <label className="block"><span className="label">Recall prompt (front of the recall card)</span><input name="recallPrompt" defaultValue={item?.recallPrompt} className="input" /></label>
      <label className="block"><span className="label">Source note</span><input name="sourceNote" defaultValue={item?.sourceNote} className="input" placeholder="e.g. NCERT Class 10, ch. 8" /></label>
      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" name="verified" defaultChecked={item?.verified} /> I verified this against a reliable source</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="timeSensitive" defaultChecked={item?.timeSensitive} /> Time-sensitive (may go out of date)</label>
      </div>
      <div className="flex items-center gap-3">
        <button disabled={pending} className="btn btn-primary">{pending ? "Saving…" : "Save"}</button>
        {state?.error && <span className="text-sm text-bad">{state.error}</span>}
      </div>
    </form>
  );
}

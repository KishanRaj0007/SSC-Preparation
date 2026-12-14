"use client";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { saveTheory } from "@/app/actions/content";
import { ImageInput } from "@/components/image-input";

const KINDS = ["CONCEPT", "FORMULA", "RULE", "SHORTCUT", "FACT", "EXCEPTION", "MISTAKE", "CONFUSABLE", "VOCAB", "CUSTOM"];
const SUBJECTS = ["MATH", "REASONING", "ENGLISH", "GA", "COMPUTER"];

type Item = { id: string; subject: string; kind: string; customKind?: string | null; chapterId?: string | null; imageKey?: string | null; title: string; body: string; example: string; recallPrompt: string; sourceNote: string; verified: boolean; timeSensitive: boolean; asOf: string };

export function TheoryForm({ item, chapters = [] }: { item?: Item; chapters?: { id: string; name: string; subject: string }[] }) {
  const [state, action, pending] = useActionState(saveTheory, null as null | { error?: string; ok?: string; slug?: string });
  const [subject, setSubject] = useState(item?.subject ?? "MATH");
  const [kind, setKind] = useState(item?.kind ?? "FORMULA");
  const router = useRouter();
  useEffect(() => { if (state?.slug) router.push(`/theory/${state.slug}`); }, [state, router]);
  return (
    <form action={action} className="space-y-3">
      {item && <input type="hidden" name="id" value={item.id} />}
      <div className="grid gap-3 sm:grid-cols-4">
        <label><span className="label">Subject</span><select name="subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="input">{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label><span className="label">Chapter (optional)</span><select name="chapterId" defaultValue={item?.chapterId ?? ""} key={subject} className="input"><option value="">Whole subject</option>{chapters.filter((c) => c.subject === subject).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label><span className="label">Kind</span><select name="kind" value={kind} onChange={(e) => setKind(e.target.value)} className="input">{KINDS.map((s) => <option key={s} value={s}>{s === "CUSTOM" ? "CUSTOM (your own label)" : s}</option>)}</select></label>
        {kind === "CUSTOM"
          ? <label><span className="label">Your label</span><input name="customKind" required defaultValue={item?.customKind ?? ""} placeholder="e.g. Mnemonic, Table, Trick" className="input" /></label>
          : <label><span className="label">As of (time-sensitive facts)</span><input type="date" name="asOf" defaultValue={item?.asOf} className="input" /></label>}
      </div>
      <label className="block"><span className="label">Title</span><input name="title" required defaultValue={item?.title} className="input" /></label>
      <label className="block"><span className="label">Body (markdown, $\LaTeX$ supported). With a photo attached, a short summary is enough.</span><textarea name="body" required rows={8} defaultValue={item?.body} className="textarea font-mono text-sm" /></label>
      <ImageInput defaultKey={item?.imageKey} label="Photo of notes / page (optional)" />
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

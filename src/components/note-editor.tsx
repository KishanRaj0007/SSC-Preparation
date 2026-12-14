"use client";
import { ImagePlus } from "lucide-react";
import { useRef, useState } from "react";
import { saveNoteFull } from "@/app/actions/notes";
import { fileUrl } from "@/lib/constants";
import { uploadImage } from "./image-input";

type Ch = { id: string; name: string; subject: string };
type Note = { id: string; title: string; body: string; kind: string; pinned: boolean; subject: string | null; chapterId: string | null; tags: string[] };

const KINDS = ["general", "formula", "grammar", "gk", "question", "mistake", "shortcut"];
const SUBJECTS: [string, string][] = [["MATH", "Maths"], ["REASONING", "Reasoning"], ["ENGLISH", "English"], ["GA", "GA"], ["COMPUTER", "Computer"]];

/** Note form. Paste a screenshot into the text box (or use Insert image) and it is uploaded and embedded. */
export function NoteEditor({ note, chapters, back, defaults }: { note?: Note; chapters: Ch[]; back: string; defaults?: { subject?: string; chapterId?: string } }) {
  const [subject, setSubject] = useState(note?.subject ?? defaults?.subject ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const ta = useRef<HTMLTextAreaElement>(null);
  const insert = async (f?: File | null) => {
    if (!f || !ta.current) return;
    setBusy(true); setErr("");
    try {
      const { key } = await uploadImage(f);
      const el = ta.current, md = `\n![image](${fileUrl(key)})\n`;
      const at = el.selectionStart ?? el.value.length;
      el.value = el.value.slice(0, at) + md + el.value.slice(at);
      el.selectionStart = el.selectionEnd = at + md.length;
      el.focus();
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <form action={saveNoteFull} className="space-y-2">
      {note && <input type="hidden" name="id" value={note.id} />}
      <input type="hidden" name="back" value={back} />
      <input name="title" defaultValue={note?.title} placeholder="Title (used as the recall prompt)" className="input" />
      <div className="grid grid-cols-2 gap-2">
        <select name="subject" required value={subject} onChange={(e) => setSubject(e.target.value)} className="input" aria-label="Subject"><option value="" disabled>Subject *</option>{SUBJECTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <select name="chapterId" required key={subject} defaultValue={note?.subject === subject ? note?.chapterId ?? "" : defaults?.subject === subject ? defaults?.chapterId ?? "" : ""} className="input" aria-label="Topic"><option value="" disabled>Topic *</option>{chapters.filter((c) => c.subject === subject).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <select name="kind" defaultValue={note?.kind ?? "general"} className="input">{KINDS.map((k) => <option key={k}>{k}</option>)}</select>
        <input name="tags" defaultValue={note?.tags.join(", ")} placeholder="tags, comma separated" className="input" />
      </div>
      <textarea ref={ta} name="body" required rows={8} defaultValue={note?.body} placeholder="Markdown & $math$ supported. Paste a screenshot here to embed it." className="textarea"
        onPaste={(e) => { const f = [...e.clipboardData.files].find((x) => x.type.startsWith("image/")); if (f) { e.preventDefault(); insert(f); } }} />
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <label className="btn btn-sm cursor-pointer"><ImagePlus className="h-3.5 w-3.5" /> Insert image<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => insert(e.target.files?.[0])} /></label>
        {busy && <span className="text-muted">Uploading…</span>}{err && <span className="text-bad">{err}</span>}
        <label className="ml-auto flex items-center gap-1.5 text-sm"><input type="checkbox" name="pinned" defaultChecked={note?.pinned} /> Pin</label>
      </div>
      <button className="btn btn-primary w-full">{note ? "Save changes" : "Save note"}</button>
    </form>
  );
}

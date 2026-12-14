"use client";
import { ImagePlus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { fileUrl } from "@/lib/constants";

export async function uploadImage(file: File): Promise<{ key: string; url: string }> {
  const fd = new FormData();
  fd.set("file", file);
  const r = await fetch("/api/images", { method: "POST", body: fd });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error ?? "Upload failed");
  return j;
}

/**
 * Image field for forms: choose a file, or paste a screenshot (Ctrl+V) anywhere on the page while
 * `pasteTarget` is focused or the field itself is focused. Writes the storage key into a hidden input.
 */
export function ImageInput({ name = "imageKey", defaultKey, label = "Photo / image", pasteGlobal = false }: { name?: string; defaultKey?: string | null; label?: string; pasteGlobal?: boolean }) {
  const [key, setKey] = useState(defaultKey ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const take = async (f: File | null | undefined) => {
    if (!f) return;
    setBusy(true); setErr("");
    try { setKey((await uploadImage(f)).key); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  useEffect(() => {
    if (!pasteGlobal) return;
    const onPaste = (e: ClipboardEvent) => {
      const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith("image/"));
      if (f) { e.preventDefault(); take(f); }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [pasteGlobal]);
  return (
    <div ref={box} tabIndex={0} className="rounded-lg border border-dashed border-line-2 p-2 outline-none focus:border-violet"
      onPaste={(e) => { const f = [...e.clipboardData.files].find((x) => x.type.startsWith("image/")); if (f) { e.preventDefault(); take(f); } }}>
      <input type="hidden" name={name} value={key} />
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="label !mb-0">{label}</span>
        <label className="btn btn-sm cursor-pointer"><ImagePlus className="h-3.5 w-3.5" /> {key ? "Replace" : "Choose"}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => take(e.target.files?.[0])} /></label>
        <span className="text-xs text-faint">or paste a screenshot (Ctrl+V){pasteGlobal ? "" : " while this box is focused"}</span>
        {busy && <span className="text-xs text-muted">Uploading…</span>}
        {err && <span className="text-xs text-bad">{err}</span>}
        {key && <button type="button" onClick={() => setKey("")} className="ml-auto text-faint hover:text-bad" title="Remove image"><X className="h-4 w-4" /></button>}
      </div>
      {key && <img src={fileUrl(key)} alt="" className="mt-2 max-h-56 rounded border border-line" />}
    </div>
  );
}

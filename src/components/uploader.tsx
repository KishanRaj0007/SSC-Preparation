"use client";
import { Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

/** Uploads a PDF directly to storage (presigned PUT on S3/R2, streamed route locally) with a progress bar. */
export function Uploader() {
  const router = useRouter();
  const [progress, setProgress] = useState<number | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const file = fd.get("file") as File | null;
    if (!file || !file.size) return setMsg("Choose a PDF first.");
    setMsg(null);
    setProgress(0);
    const r = await fetch("/api/upload", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileName: file.name, size: file.size, subject: fd.get("subject"), title: fd.get("title") || file.name.replace(/\.pdf$/i, ""), language: fd.get("language"), parserProfile: fd.get("parserProfile") }),
    });
    const j = await r.json();
    if (!r.ok) { setProgress(null); return setMsg(j.error ?? "Upload could not start."); }
    const ok = await new Promise<boolean>((resolve) => {
      const x = new XMLHttpRequest();
      x.open("PUT", j.url);
      x.setRequestHeader("Content-Type", "application/pdf");
      x.upload.onprogress = (ev) => ev.lengthComputable && setProgress(Math.round((100 * ev.loaded) / ev.total));
      x.onload = () => resolve(x.status >= 200 && x.status < 300);
      x.onerror = () => resolve(false);
      x.send(file);
    });
    if (!ok) { setProgress(null); return setMsg("Upload failed. With S3/R2, check the bucket's CORS rule allows PUT from this site (see README)."); }
    await fetch("/api/upload", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: j.id }) });
    setProgress(null);
    router.push(`/library/${j.id}`);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2">
      <input type="file" name="file" accept="application/pdf" className="input text-sm" />
      <input name="title" placeholder="Title (optional)" className="input" />
      <div className="grid grid-cols-3 gap-2">
        <select name="subject" className="input" aria-label="Subject"><option value="MATH">Maths</option><option value="REASONING">Reasoning</option><option value="ENGLISH">English</option><option value="GA">GA</option></select>
        <select name="language" className="input" aria-label="OCR language"><option value="eng">English</option><option value="hin+eng">Hindi + English</option></select>
        <select name="parserProfile" className="input" aria-label="Parser"><option value="auto">Auto</option><option value="kiran_ga">Kiran GA layout</option><option value="generic">Generic</option></select>
      </div>
      {progress != null && <div className="h-2 overflow-hidden rounded bg-panel-2"><div className="brand-bar h-full" style={{ width: `${progress}%` }} /></div>}
      {msg && <p className="text-sm text-bad">{msg}</p>}
      <button disabled={progress != null} className="btn btn-primary w-full"><Upload className="h-4 w-4" /> {progress != null ? `Uploading ${progress}%` : "Upload & process"}</button>
      <p className="text-xs text-muted">The background worker must be running to process uploads (see README → Worker).</p>
    </form>
  );
}

"use client";
import { CloudUpload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function DriveNow() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const router = useRouter();
  return (
    <span className="inline-flex items-center gap-2">
      <button className="btn btn-sm" disabled={busy} onClick={async () => {
        setBusy(true); setMsg("");
        const r = await fetch("/api/drive/run", { method: "POST" }).then((x) => x.json()).catch(() => ({ ok: false, message: "Request failed" }));
        setMsg(r.message); setBusy(false); router.refresh();
      }}><CloudUpload className="h-4 w-4" /> {busy ? "Backing up…" : "Back up now"}</button>
      {msg && <span className="text-xs text-muted">{msg}</span>}
    </span>
  );
}

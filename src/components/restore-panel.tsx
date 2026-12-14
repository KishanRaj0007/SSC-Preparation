"use client";
import { SearchCheck, ShieldCheck, Upload } from "lucide-react";
import { useState } from "react";

type Diff = { section: string; label: string; inFile: number; add: number; skip: number; note?: string };
type Res = { ok: boolean; message: string; diff?: Diff[]; exportedAt?: string; version?: number; report?: string[]; kind?: string };

/**
 * Restore in two steps: 1) dry run shows what would be added / kept per section, nothing is changed;
 * 2) restore only the ticked sections. "Protect verified records" keeps verified bank questions, mastered
 * progress and your current settings untouched. Restoring merges by id and never deletes anything.
 */
export function RestorePanel({ owner }: { owner: boolean }) {
  const [file, setFile] = useState<File | null>(null);
  const [res, setRes] = useState<Res | null>(null);
  const [done, setDone] = useState<Res | null>(null);
  const [busy, setBusy] = useState(false);
  const [protect, setProtect] = useState(true);
  const [pick, setPick] = useState<Record<string, boolean>>({});
  const send = async (dry: boolean) => {
    if (!file) return;
    setBusy(true);
    const fd = new FormData();
    fd.set("file", file);
    if (dry) fd.set("dryRun", "1");
    if (protect) fd.set("protect", "1");
    if (!dry) for (const [k, v] of Object.entries(pick)) if (v) fd.append("section", k);
    try {
      const r = await fetch("/api/restore?json=1", { method: "POST", body: fd });
      const j = (await r.json()) as Res;
      if (dry) { setRes(j); setDone(null); setPick(Object.fromEntries((j.diff ?? []).map((d) => [d.section, d.add > 0 && d.section !== "settings"]))); }
      else setDone(j);
    } catch { (dry ? setRes : setDone)({ ok: false, message: "Upload failed" }); }
    setBusy(false);
  };
  const anyPicked = Object.values(pick).some(Boolean);
  return (
    <div className="space-y-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <input type="file" accept="application/json" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setRes(null); setDone(null); }} className="input !w-auto text-sm" />
        <button disabled={!file || busy} onClick={() => send(true)} className="btn btn-sm"><SearchCheck className="h-4 w-4" /> Check (dry run)</button>
      </div>
      <label className="flex items-center gap-2"><input type="checkbox" checked={protect} onChange={(e) => setProtect(e.target.checked)} /><ShieldCheck className="h-4 w-4 text-ok" /> Protect verified records <span className="text-xs text-muted">(keep verified bank questions{owner ? "" : ""}, mastered progress and current settings)</span></label>
      {res && !res.ok && <p className="text-bad">{res.message}</p>}
      {res?.ok && res.kind === "solutions" && <p>{res.message}. <button onClick={() => send(false)} disabled={busy} className="text-violet underline">Import them</button></p>}
      {res?.ok && res.diff && (
        <div className="space-y-2">
          <p className="text-xs text-muted">Backup from {res.exportedAt ? new Date(res.exportedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "unknown date"} (format v{res.version ?? 1}). Nothing has been changed yet. Tick what to restore:</p>
          <table className="w-full text-xs">
            <thead className="text-left text-muted"><tr><th /><th>Section</th><th>In file</th><th>Would add / update</th><th>Already here / kept</th><th>Note</th></tr></thead>
            <tbody>{res.diff.map((d) => (
              <tr key={d.section} className="border-t border-line">
                <td className="py-1"><input type="checkbox" checked={!!pick[d.section]} disabled={d.add === 0 || (d.section === "settings" && protect)} onChange={(e) => setPick((p) => ({ ...p, [d.section]: e.target.checked }))} aria-label={`Restore ${d.label}`} /></td>
                <td>{d.label}</td><td>{d.inFile}</td><td className={d.add ? "font-semibold text-ok" : ""}>{d.add}</td><td>{d.skip}</td><td className="text-muted">{d.section === "settings" && protect ? "protected" : d.note}</td>
              </tr>
            ))}</tbody>
          </table>
          <button disabled={busy || !anyPicked} onClick={() => send(false)} className="btn btn-violet btn-sm"><Upload className="h-4 w-4" /> Restore ticked sections</button>
        </div>
      )}
      {busy && <p className="text-xs text-muted">Working…</p>}
      {done && <p className={done.ok ? "text-ok" : "text-bad"}>{done.ok ? "Restored: " : ""}{done.message}</p>}
    </div>
  );
}

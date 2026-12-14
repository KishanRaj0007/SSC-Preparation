"use client";
import { Eye, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Md } from "./markdown";

export type Box = { x: number; y: number; w: number; h: number };
export type RecallItem = { id: string; front: string; back: string; meta?: string; href?: string; image?: string; occlusions?: Box[] };

/** Card picture with image-occlusion masks: opaque on the front, outlined once revealed. */
export function OccludedImage({ src, boxes = [], revealed }: { src: string; boxes?: Box[]; revealed: boolean }) {
  return (
    <div className="relative mt-3 inline-block max-w-full">
      <img src={src} alt="" className="block max-h-[55vh] max-w-full rounded border border-line" />
      {boxes.map((b, k) => (
        <div key={k} className={`absolute rounded-sm ${revealed ? "border-2 border-ok bg-ok/10" : "bg-violet"}`} style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` }}>
          {!revealed && <span className="absolute inset-0 grid place-items-center text-xs font-bold text-white">{k + 1}</span>}
        </div>
      ))}
    </div>
  );
}
const GRADES = [
  { r: 0, label: "Forgot", cls: "btn-ghost text-bad", key: "1" },
  { r: 1, label: "Hard", cls: "btn-ghost text-warn", key: "2" },
  { r: 2, label: "Good", cls: "btn-ghost text-ok", key: "3" },
  { r: 3, label: "Easy", cls: "btn-violet", key: "4" },
] as const;

/** Active-recall review: try to recall, reveal, then self-grade. Space reveals, 1–4 grade. */
export function RecallDeck({ items: initial, type, doneHref, doneLabel }: { items: RecallItem[]; type: "theory" | "card"; doneHref: string; doneLabel?: string }) {
  const [items, setItems] = useState(initial);
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tally, setTally] = useState([0, 0, 0, 0]);
  const t0 = useRef(0);
  useEffect(() => { t0.current = performance.now(); }, [i]);
  const item = items[i];

  const grade = useCallback(async (r: 0 | 1 | 2 | 3) => {
    if (!item || busy) return;
    setBusy(true);
    const seconds = Math.round((performance.now() - t0.current) / 1000);
    const res = await fetch("/api/recall", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, id: item.id, result: r, seconds }) });
    setBusy(false);
    if (!res.ok) { alert("Could not save this review — check your connection and try again."); return; }
    setTally((t) => t.map((v, k) => (k === r ? v + 1 : v)));
    // forgotten items come back once more at the end of this session
    if (r === 0 && !items.slice(i + 1).some((x) => x.id === item.id)) setItems((xs) => [...xs, item]);
    setShown(false);
    setI((x) => x + 1);
  }, [busy, i, item, items, type]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input,textarea,select")) return;
      if (e.key === " " && !shown) { e.preventDefault(); setShown(true); }
      else if (shown && ["1", "2", "3", "4"].includes(e.key)) grade((Number(e.key) - 1) as 0 | 1 | 2 | 3);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [grade, shown]);

  if (!item) {
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <RotateCcw className="mx-auto h-8 w-8 text-violet" />
        <h2 className="mt-3 font-display text-xl">Session complete</h2>
        <p className="mt-2 text-sm text-muted">{tally[0]} forgot · {tally[1]} hard · {tally[2]} good · {tally[3]} easy</p>
        <Link href={doneHref} className="btn btn-primary mt-5">{doneLabel ?? "Done"}</Link>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between text-xs text-muted"><span>{i + 1} / {items.length}</span><span>{item.meta}</span></div>
      <div className="card min-h-48 p-6">
        <Md>{item.front}</Md>
        {item.image && <OccludedImage src={item.image} boxes={item.occlusions} revealed={shown} />}
        {shown && <div className="rise mt-5 border-t border-line pt-4"><Md>{item.back}</Md>{item.href && <Link href={item.href} className="mt-2 inline-block text-xs text-violet">Open full item →</Link>}</div>}
      </div>
      {!shown ? (
        <button onClick={() => setShown(true)} className="btn btn-primary w-full"><Eye className="h-4 w-4" /> Reveal <span className="kbd">Space</span></button>
      ) : (
        <div className="grid grid-cols-4 gap-2">
          {GRADES.map((g) => <button key={g.r} disabled={busy} onClick={() => grade(g.r)} className={`btn ${g.cls}`}>{g.label} <span className="kbd">{g.key}</span></button>)}
        </div>
      )}
      <p className="text-center text-xs text-faint">Say the answer to yourself (or write it) before revealing — recall, not recognition.</p>
    </div>
  );
}

"use client";
import { Eye, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Md } from "./markdown";

/** Active recall over notes: see the title and topic, recall the content, reveal, then mark it. */
export function NoteRecall({ items }: { items: { id: string; prompt: string; meta: string; body: string }[] }) {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [score, setScore] = useState({ got: 0, missed: [] as string[] });
  const item = items[i];
  const next = (got: boolean) => {
    setScore((s) => ({ got: s.got + (got ? 1 : 0), missed: got ? s.missed : [...s.missed, item.prompt] }));
    setShown(false); setI((x) => x + 1);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === " " && !shown) { e.preventDefault(); setShown(true); }
      else if (shown && (e.key === "1" || e.key === "2")) next(e.key === "1");
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });
  if (!item) return (
    <div className="card mx-auto max-w-xl p-8 text-center">
      <RotateCcw className="mx-auto h-8 w-8 text-violet" />
      <h2 className="mt-3 font-display text-xl">Recall complete: {score.got}/{items.length}</h2>
      {score.missed.length > 0 && <div className="mt-3 text-left text-sm"><div className="mb-1 text-muted">Re-read these:</div><ul className="list-disc pl-5">{score.missed.map((m, k) => <li key={k}>{m}</li>)}</ul></div>}
      <Link href="/notes" className="btn btn-primary mt-5">Back to notes</Link>
    </div>
  );
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex justify-between text-xs text-muted"><span>{i + 1} / {items.length}</span><span>{item.meta}</span></div>
      <div className="card min-h-48 p-6">
        <div className="font-display text-lg font-semibold">{item.prompt}</div>
        <p className="mt-1 text-xs text-faint">Say or write everything you remember about this, then reveal.</p>
        {shown && <div className="rise mt-5 border-t border-line pt-4"><Md>{item.body}</Md></div>}
      </div>
      {!shown ? <button onClick={() => setShown(true)} className="btn btn-primary w-full"><Eye className="h-4 w-4" /> Reveal <span className="kbd">Space</span></button> : (
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => next(false)} className="btn btn-ghost text-bad">Missed parts <span className="kbd">2</span></button>
          <button onClick={() => next(true)} className="btn btn-violet">Recalled it <span className="kbd">1</span></button>
        </div>
      )}
    </div>
  );
}

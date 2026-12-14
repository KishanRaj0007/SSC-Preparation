"use client";
import { useEffect, useRef, useState } from "react";

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;

export function scoreTyping(passage: string, typed: string) {
  const want = passage.trim().split(/\s+/);
  const got = typed.trim().split(/\s+/).filter(Boolean);
  let ok = 0;
  for (let i = 0; i < got.length; i++) if (got[i] === want[i]) ok++;
  return { words: got.length, errors: got.length - ok, accuracy: got.length ? ok / got.length : 0 };
}

export function TypingTest({ passage, mockId }: { passage: string; mockId: string | null }) {
  const [minutes, setMinutes] = useState(15);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [typed, setTyped] = useState("");
  const [keys, setKeys] = useState(0);
  const [done, setDone] = useState<null | { words: number; errors: number; accuracy: number; seconds: number }>(null);
  const finished = useRef(false);
  useEffect(() => { if (!startedAt) return; const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t); }, [startedAt]);
  const left = startedAt ? Math.ceil((startedAt + minutes * 60000 - now) / 1000) : minutes * 60;

  const finish = async () => {
    if (finished.current || !startedAt) return;
    finished.current = true;
    const seconds = Math.min(minutes * 60, Math.round((Date.now() - startedAt) / 1000));
    const r = { ...scoreTyping(passage, typed), seconds };
    setDone(r);
    await fetch("/api/typing", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...r, keystrokes: keys, passage: passage.slice(0, 300), mockAttemptId: mockId }) });
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (startedAt && left <= 0) finish(); }, [left]);

  return (
    <div className="card space-y-3 p-4">
      <div className="flex flex-wrap items-center gap-3">
        {!startedAt && <label className="text-sm">Duration <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} className="input !inline-block !w-auto !py-1">{[5, 10, 15].map((m) => <option key={m} value={m}>{m} min</option>)}</select></label>}
        <div className="font-mono text-lg">{fmt(left)}</div>
        <div className="text-sm text-muted">{keys} key depressions</div>
        {startedAt && !done && <button onClick={finish} className="btn btn-primary btn-sm ml-auto">Finish</button>}
      </div>
      <div className="scroll-thin max-h-48 overflow-y-auto rounded-lg border hairline bg-panel-2 p-3 text-sm leading-relaxed select-none">{passage}</div>
      <textarea value={typed} disabled={!!done} rows={8} className="textarea font-mono text-sm" placeholder="Start typing here; the clock starts on your first key."
        onPaste={(e) => e.preventDefault()} onDrop={(e) => e.preventDefault()}
        onKeyDown={(e) => { if (e.key.length === 1 || e.key === "Backspace" || e.key === "Enter") { if (!startedAt) { setStartedAt(Date.now()); setNow(Date.now()); } setKeys((k) => k + 1); } }}
        onChange={(e) => setTyped(e.target.value)} />
      {done && (
        <div className="grid gap-2 text-sm sm:grid-cols-4">
          <div className="card-flat p-3">Key depressions <b className="block text-xl">{keys}</b></div>
          <div className="card-flat p-3">Pace per 15 min <b className={`block text-xl ${keys / Math.max(1, done.seconds) * 900 >= 2000 ? "text-ok" : "text-bad"}`}>{Math.round(keys / Math.max(1, done.seconds) * 900)}</b></div>
          <div className="card-flat p-3">Words / errors <b className="block text-xl">{done.words} / {done.errors}</b></div>
          <div className="card-flat p-3">Accuracy <b className="block text-xl">{Math.round(done.accuracy * 100)}%</b></div>
        </div>
      )}
    </div>
  );
}

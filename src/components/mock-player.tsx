"use client";
import { Eye, EyeOff, Flag, Lock, Pause, Play, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Md } from "./markdown";

type Q = { id: string; text: string; options: { key: string; text: string }[]; diagram: string | null; hasDiagram: boolean };
type Sec = { key: string; name: string; ids: string[]; marks: number; negative: number; minutes: number | null };
type R = { key: string | null; timeMs: number; marked: boolean; visited: boolean; visits?: number[] };
type St = { sec?: number; secEndsAt?: number; pausedAt?: number | null };

const fmtT = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 3600) ? `${Math.floor(s / 3600)}:` : ""}${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};
const blank = (): R => ({ key: null, marked: false, visited: true, timeMs: 0, visits: [] });

/**
 * Exam-style CBT player.
 * - 5 palette states: not visited · not answered · answered · marked · answered & marked (counted in the score).
 * - Sectional lock (2026 pattern): each section has its own clock kept on the server; when it ends (or you submit
 *   the section) you move on and cannot go back; unused time is not carried over.
 * - Official mocks cannot be paused; custom drills can.
 * - Time is tracked per question and per visit; answers autosave every 10 s and on every section change.
 */
export function MockPlayer({ id, title, questions, sections, lock, noPause, deadlineAt: dl0, serverNow, state: st0, initial, silent: silent0 }: {
  id: string; title: string; questions: Q[]; sections: Sec[]; lock: boolean; noPause: boolean; deadlineAt: number; serverNow: number;
  state: St; initial: Record<string, R>; silent: boolean;
}) {
  const router = useRouter();
  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  const order = useMemo(() => sections.flatMap((s) => s.ids), [sections]);
  const [st, setSt] = useState<St>(st0);
  const [deadlineAt, setDeadline] = useState(dl0);
  const firstOf = (sec: number) => sections[Math.min(sec, sections.length - 1)]?.ids[0] ?? order[0];
  const [cur, setCur] = useState(() => (lock ? firstOf(st0.sec ?? 0) : order[0]));
  const [resp, setResp] = useState<Record<string, R>>(() => (cur && !initial[cur] ? { ...initial, [cur]: blank() } : initial));
  // server clock minus browser clock; set from the page render, refreshed by every autosave reply
  const [offset, setOffset] = useState(() => serverNow - Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [confirm, setConfirm] = useState<"" | "test" | "section">("");
  const [saving, setSaving] = useState<"idle" | "saving" | "error">("idle");
  const [silent, setSilent] = useState(silent0);
  const submitted = useRef(false);
  const advancing = useRef(false);
  const enteredAt = useRef(0);
  const dirty = useRef(false);
  const respRef = useRef(resp);
  useEffect(() => { respRef.current = resp; }, [resp]);
  useEffect(() => { enteredAt.current = performance.now(); }, [serverNow]);

  const secIdx = lock ? st.sec ?? 0 : sections.findIndex((s) => s.ids.includes(cur));
  const allowed = (qid: string) => !lock || sections[st.sec ?? 0]?.ids.includes(qid);
  const secOfCur = sections.find((s) => s.ids.includes(cur));
  const paused = !!st.pausedAt;
  const clock = now + offset;
  const endsAt = lock && st.secEndsAt ? st.secEndsAt : deadlineAt;
  const left = paused ? endsAt - (st.pausedAt ?? clock) : endsAt - clock;

  /** Close the current visit: add its time to the question and to its visit list. */
  const flush = useCallback((r: Record<string, R>, qid: string) => {
    const dt = Math.round(performance.now() - enteredAt.current);
    enteredAt.current = performance.now();
    if (!(dt > 0 && dt < 3_600_000) || paused) return r;
    const x = r[qid] ?? blank();
    return { ...r, [qid]: { ...x, visited: true, timeMs: x.timeMs + dt, visits: [...(x.visits ?? []), dt].slice(-200) } };
  }, [paused]);

  const go = (qid: string) => {
    if (!allowed(qid) || qid === cur || paused) return;
    setResp((r) => { const f = flush(r, cur); return { ...f, [qid]: { ...(f[qid] ?? blank()), visited: true } }; });
    dirty.current = true;
    setCur(qid);
  };

  const post = useCallback(async (extra: Record<string, unknown>, payload: Record<string, R>) => {
    setSaving("saving");
    try {
      const res = await fetch(`/api/mocks/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ responses: payload, ...extra }) });
      if (!res.ok) throw new Error();
      const j = await res.json();
      setSaving("idle");
      dirty.current = false;
      if (j.state) setSt(j.state);
      if (j.deadlineAt) setDeadline(j.deadlineAt);
      if (j.serverNow) setOffset(j.serverNow - Date.now());
      return j as { submitted: boolean; state?: St };
    } catch {
      setSaving("error");
      return null;
    }
  }, [id]);

  const finish = useCallback(async () => {
    if (submitted.current) return;
    submitted.current = true;
    const final = flush(respRef.current, cur);
    const j = await post({ submit: true }, final);
    if (j?.submitted) router.push(`/mocks/${id}/result`);
    else { submitted.current = false; alert("Submission failed. Your answers are kept on this page: check the connection and press Submit again."); }
  }, [cur, flush, id, post, router]);

  const advance = useCallback(async () => {
    if (advancing.current || submitted.current) return;
    advancing.current = true;
    const from = st.sec ?? 0;
    const final = flush(respRef.current, cur);
    setResp(final);
    const j = await post({ advance: from }, final);
    advancing.current = false;
    if (!j) return;
    if (j.submitted) { submitted.current = true; router.push(`/mocks/${id}/result`); return; }
    const nx = j.state?.sec ?? from + 1;
    const first = firstOf(nx);
    setCur(first);
    setResp((r) => ({ ...r, [first]: { ...(r[first] ?? blank()), visited: true } }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, flush, id, post, router, st.sec]);

  // clock and time-driven transitions
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (paused) return;
    if (lock && st.secEndsAt && clock >= st.secEndsAt) { advance(); return; }
    if (!lock && clock >= deadlineAt) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);
  // autosave
  useEffect(() => {
    const t = setInterval(() => { if (dirty.current && !submitted.current && !advancing.current) post({}, respRef.current); }, 10000);
    return () => clearInterval(t);
  }, [post]);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (!submitted.current) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const togglePause = async () => {
    const final = flush(respRef.current, cur);
    setResp(final);
    await post({ pause: paused ? "resume" : "pause" }, final);
    enteredAt.current = performance.now();
  };

  const q = byId.get(cur)!;
  const r = resp[cur];
  const setKey = (key: string | null) => { setResp((x) => ({ ...x, [cur]: { ...(x[cur] ?? blank()), key } })); dirty.current = true; };
  const toggleMark = () => { setResp((x) => ({ ...x, [cur]: { ...(x[cur] ?? blank()), marked: !x[cur]?.marked } })); dirty.current = true; };
  const nextAllowed = () => {
    const idx = order.indexOf(cur);
    for (let k = idx + 1; k < order.length; k++) if (allowed(order[k])) return order[k];
    return null;
  };
  const saveNext = () => { const n = nextAllowed(); if (n) go(n); };

  const stateOf = (qid: string) => {
    const x = resp[qid];
    if (!x?.visited) return "nv";
    if (x.key && x.marked) return "am";
    if (x.marked) return "m";
    if (x.key) return "a";
    return "na";
  };
  const STYLE: Record<string, string> = {
    nv: "border-line bg-panel-2 text-muted", na: "border-bad/60 bg-bad/15 text-bad", a: "border-ok/60 bg-ok/20 text-ok",
    m: "border-violet/70 bg-violet/20 text-violet", am: "border-violet bg-violet/40 text-white",
  };
  const scope = lock ? sections[st.sec ?? 0]?.ids ?? [] : order;
  const counts = scope.reduce((a, qid) => { a[stateOf(qid)]++; return a; }, { nv: 0, na: 0, a: 0, m: 0, am: 0 } as Record<string, number>);
  const showTimer = !silent || left < 5 * 60000;
  const isLast = lock && (st.sec ?? 0) >= sections.length - 1;

  if (!q) return <div className="card p-6 text-sm text-muted">Finishing…</div>;
  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap items-center gap-3 p-3">
        <div className="min-w-0 flex-1"><div className="truncate font-medium">{title}</div>
          <div className="text-xs text-muted">{secOfCur?.name} · +{secOfCur?.marks} / −{secOfCur?.negative}{lock ? ` · section ${secIdx + 1} of ${sections.length}: locked when its time ends` : ""}{noPause ? " · no pause" : ""}</div></div>
        <span className="text-xs text-muted">{saving === "saving" ? "saving…" : saving === "error" ? <span className="text-bad">autosave failed, retrying</span> : "saved"}</span>
        <button onClick={() => setSilent((s) => !s)} className="btn btn-ghost btn-sm" title={silent ? "Show timer" : "Silent timer: hide the countdown until the last 5 minutes"}>{silent ? <EyeOff size={15} /> : <Eye size={15} />}</button>
        <div className={`rounded-lg px-3 py-1.5 font-mono text-lg ${left < 300000 ? "bg-bad/20 text-bad" : "bg-panel-2"}`}>{showTimer ? fmtT(left) : "••:••"}</div>
        {!noPause && !lock && <button onClick={togglePause} className="btn btn-ghost btn-sm">{paused ? <><Play size={15} /> Resume</> : <><Pause size={15} /> Pause</>}</button>}
        {lock && !isLast ? (
          <button onClick={() => setConfirm("section")} className="btn btn-violet btn-sm"><Lock className="h-4 w-4" /> Submit section</button>
        ) : (
          <button onClick={() => setConfirm("test")} className="btn btn-primary btn-sm"><Send className="h-4 w-4" /> Submit</button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {sections.map((s, i) => {
          const ok = !lock || i === (st.sec ?? 0);
          return <button key={s.key} disabled={!ok || !s.ids.length} onClick={() => s.ids[0] && go(s.ids[0])} className={`chip ${secOfCur?.key === s.key ? "chip-violet" : ""} disabled:opacity-40`}>
            {lock && i < (st.sec ?? 0) && <Lock size={11} />} {s.name} ({s.ids.length}{s.minutes ? ` · ${s.minutes} min` : ""})</button>;
        })}
      </div>
      <div className="grid gap-3 lg:grid-cols-[1fr_300px]">
        <div className="card relative p-5">
          {paused && <div className="absolute inset-0 z-10 grid place-items-center rounded-2xl bg-panel/95 text-center"><div><p className="font-medium">Paused</p><p className="mt-1 text-sm text-muted">The clock is stopped. Questions are hidden.</p><button onClick={togglePause} className="btn btn-primary mt-3"><Play size={15} /> Resume</button></div></div>}
          <div className="mb-3 flex items-center justify-between text-sm text-muted"><span>Question {order.indexOf(cur) + 1} of {order.length}</span><span className="font-mono text-xs">this question: {fmtT(r?.timeMs ?? 0)} · visits {(r?.visits?.length ?? 0) + 1}</span></div>
          <Md>{q.text}</Md>
          {q.diagram && <img src={q.diagram} alt="Diagram" className="mt-3 max-h-80 rounded border border-line" />}
          {q.hasDiagram && !q.diagram && ![q.text, ...q.options.map((o) => o.text)].some((t) => t.includes("![")) && <p className="mt-2 text-xs text-warn">This question refers to a figure that has not been cropped yet.</p>}
          <div className="mt-4 space-y-2">
            {q.options.map((o) => (
              <button key={o.key} onClick={() => setKey(o.key)} className="opt flex w-full items-start text-left" data-state={r?.key === o.key ? "selected" : undefined}><b className="mr-2 shrink-0">({o.key})</b><span className="min-w-0 flex-1"><Md>{o.text}</Md></span></button>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button onClick={() => { toggleMark(); saveNext(); }} className="btn btn-violet btn-sm"><Flag className="h-4 w-4" /> Mark for review &amp; next</button>
            <button onClick={() => setKey(null)} className="btn btn-ghost btn-sm">Clear response</button>
            <button onClick={saveNext} className="btn btn-primary btn-sm ml-auto">Save &amp; next</button>
          </div>
        </div>
        <div className="card p-4">
          <div className="grid grid-cols-2 gap-1 text-[11px] text-muted">
            <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-ok/60" /><b className="text-ok">{counts.a}</b> answered</span>
            <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-bad/50" /><b className="text-bad">{counts.na}</b> not answered</span>
            <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-panel-2 border border-line" /><b>{counts.nv}</b> not visited</span>
            <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-violet/40" /><b className="text-violet">{counts.m}</b> marked</span>
            <span className="col-span-2"><i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-violet" /><b className="text-violet">{counts.am}</b> answered &amp; marked (counted in the score)</span>
          </div>
          <div className="scroll-thin mt-3 max-h-[60vh] space-y-3 overflow-y-auto">
            {sections.map((s) => (
              <div key={s.key}>
                <div className="mb-1 text-xs font-medium">{s.name}</div>
                <div className="grid grid-cols-6 gap-1">
                  {s.ids.map((qid) => (
                    <button key={qid} disabled={!allowed(qid)} onClick={() => go(qid)}
                      className={`h-8 rounded border text-xs disabled:opacity-30 ${STYLE[stateOf(qid)]} ${qid === cur ? "ring-2 ring-crimson" : ""}`}>{order.indexOf(qid) + 1}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="card w-full max-w-md p-5">
            <h3 className="font-display text-lg">{confirm === "section" ? `Submit ${secOfCur?.name}?` : "Submit the test?"}</h3>
            <p className="mt-2 text-sm text-muted">{counts.a + counts.am} answered · {counts.na + counts.nv + counts.m} unanswered · {counts.m + counts.am} marked for review.
              {confirm === "section" ? " You cannot return to this section, and its unused time is not carried over." : " You cannot change answers after submitting."}</p>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setConfirm("")} className="btn btn-ghost">Back</button>
              <button onClick={() => { const c = confirm; setConfirm(""); if (c === "section") advance(); else finish(); }} className="btn btn-primary">Submit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

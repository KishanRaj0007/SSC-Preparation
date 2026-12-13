"use client";
import { Flag, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Md } from "./markdown";

type Q = { id: string; text: string; options: { key: string; text: string }[]; diagram: string | null; hasDiagram: boolean };
type Sec = { key: string; name: string; group: string | null; ids: string[]; marks: number; negative: number };
type Group = { key: string; name: string; endsAt: number };
type R = { key: string | null; timeMs: number; marked: boolean; visited: boolean };

const fmtT = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 3600) ? `${Math.floor(s / 3600)}:` : ""}${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

/** Exam-style player: sectional timing/locking, palette, mark-for-review, autosave every 15 s, auto-submit at the deadline. */
export function MockPlayer({ id, title, questions, sections, groups, deadlineAt, initial }: {
  id: string; title: string; questions: Q[]; sections: Sec[]; groups: Group[]; deadlineAt: number; initial: Record<string, R>;
}) {
  const router = useRouter();
  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  const order = useMemo(() => sections.flatMap((s) => s.ids), [sections]);
  const [resp, setResp] = useState<Record<string, R>>(() => order[0] && !initial[order[0]] ? { ...initial, [order[0]]: { key: null, marked: false, visited: true, timeMs: 0 } } : initial);
  const [cur, setCur] = useState(order[0]);
  const [now, setNow] = useState(() => Date.now());
  const [confirm, setConfirm] = useState(false);
  const [saving, setSaving] = useState<"idle" | "saving" | "error">("idle");
  const submitted = useRef(false);
  const enteredAt = useRef(0);
  const dirty = useRef(false);

  const activeGroup = groups.length ? groups.find((g) => now < g.endsAt) ?? null : null;
  const groupOf = (qid: string) => sections.find((s) => s.ids.includes(qid))?.group ?? null;
  const allowed = (qid: string) => !groups.length || groupOf(qid) === activeGroup?.key;
  const secOfCur = sections.find((s) => s.ids.includes(cur));
  const endsAt = activeGroup ? activeGroup.endsAt : deadlineAt;

  // accumulate time on the current question
  const flushTime = useCallback(() => {
    const dt = performance.now() - enteredAt.current;
    enteredAt.current = performance.now();
    if (dt > 0 && dt < 3_600_000) {
      setResp((r) => ({ ...r, [cur]: { ...(r[cur] ?? { key: null, marked: false, visited: true, timeMs: 0 }), timeMs: (r[cur]?.timeMs ?? 0) + Math.round(dt), visited: true } }));
      dirty.current = true;
    }
  }, [cur]);

  useEffect(() => { enteredAt.current = performance.now(); }, []);
  const go = (qid: string) => {
    if (!allowed(qid) || qid === cur) return;
    flushTime();
    setCur(qid);
    setResp((r) => ({ ...r, [qid]: { ...(r[qid] ?? { key: null, marked: false, timeMs: 0 }), visited: true } }));
  };

  const save = useCallback(async (submit: boolean, payload: Record<string, R>) => {
    setSaving("saving");
    try {
      const res = await fetch(`/api/mocks/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ responses: payload, submit }) });
      if (!res.ok) throw new Error();
      const j = await res.json();
      setSaving("idle");
      dirty.current = false;
      return j.submitted as boolean;
    } catch {
      setSaving("error");
      return false;
    }
  }, [id]);

  const doSubmit = useCallback(async () => {
    if (submitted.current) return;
    submitted.current = true;
    const dt = performance.now() - enteredAt.current;
    const final = { ...resp, [cur]: { ...(resp[cur] ?? { key: null, marked: false, visited: true, timeMs: 0 }), timeMs: (resp[cur]?.timeMs ?? 0) + Math.round(dt) } };
    const ok = await save(true, final);
    if (ok) router.push(`/mocks/${id}/result`);
    else { submitted.current = false; alert("Submission failed — your answers are kept on this page. Check the connection and press Submit again."); }
  }, [cur, id, resp, router, save]);

  // clock, section switch, auto-submit
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (now >= deadlineAt) { doSubmit(); return; }
    if (groups.length && activeGroup && !allowed(cur)) {
      flushTime();
      const first = order.find((q) => groupOf(q) === activeGroup.key);
      // time-driven section lock (sync with the clock, not a render cascade)
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (first) setCur(first);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);
  // autosave
  const respRef = useRef(resp);
  useEffect(() => { respRef.current = resp; }, [resp]);
  useEffect(() => {
    const t = setInterval(() => { if (dirty.current && !submitted.current) save(false, respRef.current); }, 15000);
    return () => clearInterval(t);
  }, [save]);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (!submitted.current) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const q = byId.get(cur)!;
  const r = resp[cur];
  const setKey = (key: string | null) => { setResp((x) => ({ ...x, [cur]: { ...(x[cur] ?? { marked: false, visited: true, timeMs: 0 }), key } })); dirty.current = true; };
  const toggleMark = () => { setResp((x) => ({ ...x, [cur]: { ...(x[cur] ?? { key: null, visited: true, timeMs: 0 }), marked: !x[cur]?.marked } })); dirty.current = true; };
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
  const counts = order.reduce((a, qid) => { a[stateOf(qid)]++; return a; }, { nv: 0, na: 0, a: 0, m: 0, am: 0 } as Record<string, number>);
  const left = endsAt - now;

  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap items-center gap-3 p-3">
        <div className="min-w-0 flex-1"><div className="truncate font-medium">{title}</div>
          <div className="text-xs text-muted">{secOfCur?.name} · +{secOfCur?.marks} / −{secOfCur?.negative}{activeGroup ? ` · ${activeGroup.name} (sections lock when time ends)` : ""}</div></div>
        <span className="text-xs text-muted">{saving === "saving" ? "saving…" : saving === "error" ? <span className="text-bad">autosave failed — retrying</span> : "saved"}</span>
        <div className={`rounded-lg px-3 py-1.5 font-mono text-lg ${left < 300000 ? "bg-bad/20 text-bad" : "bg-panel-2"}`}>{fmtT(left)}</div>
        <button onClick={() => { flushTime(); setConfirm(true); }} className="btn btn-primary btn-sm"><Send className="h-4 w-4" /> Submit</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {sections.map((s) => {
          const ok = !groups.length || s.group === activeGroup?.key;
          return <button key={s.key} disabled={!ok || !s.ids.length} onClick={() => s.ids[0] && go(s.ids[0])} className={`chip ${secOfCur?.key === s.key ? "chip-violet" : ""} disabled:opacity-40`}>{s.name} ({s.ids.length})</button>;
        })}
      </div>
      <div className="grid gap-3 lg:grid-cols-[1fr_300px]">
        <div className="card p-5">
          <div className="mb-3 text-sm text-muted">Question {order.indexOf(cur) + 1} of {order.length}</div>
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
            <span>■ <b className="text-ok">{counts.a}</b> answered</span><span>■ <b className="text-bad">{counts.na}</b> not answered</span>
            <span>■ <b>{counts.nv}</b> not visited</span><span>■ <b className="text-violet">{counts.m + counts.am}</b> marked</span>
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
            <h3 className="font-display text-lg">Submit the test?</h3>
            <p className="mt-2 text-sm text-muted">{counts.a + counts.am} answered · {counts.na + counts.nv + counts.m} unanswered · {counts.m + counts.am} marked for review. You cannot change answers after submitting.</p>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setConfirm(false)} className="btn btn-ghost">Back to test</button>
              <button onClick={doSubmit} className="btn btn-primary">Submit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

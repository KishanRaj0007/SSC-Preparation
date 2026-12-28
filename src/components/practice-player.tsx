"use client";
import {
  Archive, ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, ListChecks, ListPlus, Check, ChevronDown, Copy, EyeOff, Eye, FileImage, Flag, Lightbulb, NotebookPen, Pause, Play,
  Plus, SkipForward, StickyNote, Timer, X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { setSkipUnverified } from "@/app/actions/prefs";
import { resumeIndex } from "@/lib/resume";
import { Md } from "./markdown";
import { SwitchFace } from "./switch";
import { cx, SubjectDot } from "./ui";

type Opt = { key: string; text: string };
type Q = {
  id: string; code: string; text: string; options: Opt[]; hint: string | null; hasDiagram: boolean; examRaw: string | null;
  examYear: number | null; sourcePage: number | null; bookNumber: number | null; sourceSection: string | null;
  subject: { code: string; name: string }; chapter: { id: string; name: string } | null;
  patterns: { pattern: { id: string; name: string; slug: string } }[];
  answerStatus: string; textStatus: string; optionsStatus: string; examTier: number | null;
};
type Sol = {
  correctKey: string | null; answerNote: string | null; solution: string | null; shortMethod: string | null; altSolution: string | null;
  solutionOrigin: string | null; solutionStatus: string; answerStatus: string; reviewNote: string | null; solutionPage: number | null;
  theory: { theory: { id: string; title: string; kind: string; body: string; slug: string } }[];
  patterns: { pattern: { id: string; name: string; slug: string; approach: string; shortcuts: string; traps: string } }[];
};
type QState = { attempts: number; color: string; bookmarked: boolean; bookmarkTags?: string[]; inBank?: boolean; retired?: boolean; longMethod?: boolean };
type Loaded = { question: Q; state: QState | null; note: string; pageImage: string | null; diagram: string | null; solution?: Sol };
type ErrInfo = { id: string; severity: string; resolved: boolean; relapsed: boolean } | null;
type Result = { correct: boolean | null; selected: string | null; timeMs: number; capped?: boolean; restored?: boolean; error?: ErrInfo; outcome?: { color: string; dueAt: string; intervalDays: number; needsSpeed: boolean } | null };
const BOOKMARK_TAGS = ["Good Shortcut", "Tricky Concept", "Calculation Heavy", "Revise Before Exam", "Disputed Key"];

const ERR = [
  ["CONCEPT", "Concept unclear"], ["FORMULA_FORGOTTEN", "Formula forgotten"], ["RULE_FORGOTTEN", "Rule forgotten"],
  ["WRONG_APPLICATION", "Wrong application"], ["PATTERN_NOT_RECOGNISED", "Pattern not recognised"], ["CALCULATION", "Calculation error"],
  ["READING", "Misread question"], ["TIME_MANAGEMENT", "Took too long"], ["FACT_NOT_KNOWN", "Fact not known"], ["CARELESSNESS", "Careless"],
] as const;
const LETTER = ["A", "B", "C", "D", "E"];

async function post(url: string, body: unknown) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true }); // keepalive: finishes even if the page is left
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? r.statusText);
  return r.json();
}

export function PracticePlayer({ sessionId, title, ids: ids0, startAt, targetSec, targetSecT2, hardCap, silent: silent0, nextBatch, unverified, hideUnverified, saved }: {
  sessionId: string; title: string; ids: string[]; startAt: number; targetSec: Record<string, number>; targetSecT2: Record<string, number>; timed: boolean;
  hardCap?: boolean; silent?: boolean; nextBatch?: string | null;
  unverified: string[]; hideUnverified: boolean; // questions of this set with unverified text, and the user's switch
  saved: Record<string, Result>; // answers already given in this set
}) {
  const [ids, setIds] = useState(ids0);
  const [silent, setSilent] = useState(!!silent0);
  const [injected, setInjected] = useState<Record<string, string>>({});
  const [bad, setBad] = useState(() => new Set(unverified));
  const [hide, setHide] = useState(hideUnverified);
  const [idx, setIdx] = useState(() => resumeIndex(ids0, startAt, (q) => !saved[q] && !(hideUnverified && unverified.includes(q))));
  const [cache, setCache] = useState<Record<string, Loaded>>({});
  const [results, setResults] = useState<Record<string, Result>>(saved);
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [sel, setSel] = useState<string | null>(null);
  const [conf, setConf] = useState<1 | 2 | 3>(2);
  const [guessed, setGuessed] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [showPage, setShowPage] = useState(false);
  const [palette, setPalette] = useState(false);
  const [finished, setFinished] = useState(false);
  const startRef = useRef(0);
  const accRef = useRef(0);
  const movedRef = useRef(false); // the user has answered or changed question since opening

  const id = ids[idx];
  const cur = cache[id];
  const res = results[id];
  // Hidden = unverified and not answered yet. The set itself keeps them, so turning the switch off brings them back.
  const hidden = useCallback((q: string, on = hide) => on && bad.has(q) && !results[q], [hide, bad, results]);
  /** The nearest question that may be shown, from n onwards in direction d; -1 or ids.length when there is none. */
  const step = useCallback((n: number, d: number, on = hide) => {
    while (n >= 0 && n < ids.length && hidden(ids[n], on)) n += d;
    return n;
  }, [ids, hidden, hide]);
  const visible = useMemo(() => ids.map((q, i) => ({ q, i })).filter((x) => x.i === idx || !hidden(x.q)), [ids, idx, hidden]);
  const at = visible.findIndex((x) => x.i === idx);

  const load = useCallback(async (qid: string, withSolution = false) => {
    const r = await fetch(`/api/questions/${qid}${withSolution ? "?solution=1" : ""}`);
    if (!r.ok) throw new Error("Could not load question");
    const data = (await r.json()) as Loaded;
    setCache((c) => ({ ...c, [qid]: { ...c[qid], ...data } }));
    return data;
  }, []);

  useEffect(() => { startRef.current = Date.now(); }, []);

  // The back and forward buttons can bring up a copy of this page from before the latest answers: fetch them.
  useEffect(() => {
    let on = true;
    fetch(`/api/practice/${sessionId}`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((d: { ids: string[]; unverified: string[]; results: Record<string, Result>; position: number } | null) => {
      if (!on || !d || (d.ids.length === ids0.length && Object.keys(d.results).every((q) => saved[q]))) return;
      const skip = new Set(d.unverified);
      setIds(d.ids); setBad(skip);
      setResults((r) => ({ ...d.results, ...r }));
      if (movedRef.current) setIdx((i) => Math.max(0, d.ids.indexOf(ids0[i])));
      else {
        setIdx(resumeIndex(d.ids, d.position, (q) => !d.results[q] && !(hideUnverified && skip.has(q))));
        setSel(null); accRef.current = 0; startRef.current = Date.now(); setElapsed(0);
      }
    }).catch(() => {});
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // load current + prefetch next (state is only set after the fetch resolves)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!cache[id] || (res && !cache[id].solution)) load(id, !!res).catch((e) => setErr(String(e)));
    const nxt = ids[step(idx + 1, 1)];
    if (nxt && !cache[nxt]) load(nxt).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, !!res]);

  // timer
  useEffect(() => {
    if (res || paused) return;
    const t = setInterval(() => setElapsed(accRef.current + (Date.now() - startRef.current)), 250);
    return () => clearInterval(t);
  }, [res, paused, id]);

  const togglePause = useCallback(() => {
    setPaused((p) => {
      if (!p) accRef.current += Date.now() - startRef.current;
      else startRef.current = Date.now();
      return !p;
    });
  }, []);

  /** Move to another question and reset the per-question UI. */
  const goTo = useCallback((n: number) => {
    movedRef.current = true;
    setIdx(n);
    setSel(results[ids[n]]?.selected ?? null);
    setConf(2); setGuessed(false); setHintUsed(false); setShowHint(false); setShowPage(false); setErr(null);
    accRef.current = 0; startRef.current = Date.now(); setElapsed(0); setPaused(false);
  }, [ids, results]);
  const spent = () => (paused ? accRef.current : accRef.current + (Date.now() - startRef.current));

  const submit = useCallback(async (key: string | null, capped = false) => {
    if (res || busy || !cur) return;
    movedRef.current = true;
    setBusy(true); setErr(null);
    const timeMs = spent();
    try {
      const out = await post("/api/attempts", {
        questionId: id, sessionId, selectedKey: key, timeMs, confidence: conf, guessed, hintUsed, position: step(idx + 1, 1),
      });
      setResults((r) => ({ ...r, [id]: { correct: out.correct, selected: key, timeMs, outcome: out.outcome, error: out.error, capped } }));
      setCache((c) => ({ ...c, [id]: { ...c[id], solution: out.solution } }));
    } catch (e) {
      setErr(String(e));
    } finally {
      setBusy(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [res, busy, cur, id, sessionId, conf, guessed, hintUsed, idx, step]);

  const go = useCallback((d: number) => {
    const n = step(idx + d, d);
    if (n >= ids.length) { setFinished(true); return; }
    if (n >= 0) goTo(n);
  }, [idx, ids.length, goTo, step]);

  const toggleHide = async () => {
    const on = !hide;
    setHide(on);
    // on an unanswered unverified question: move straight to the next one (or the last one before it)
    if (hidden(id, on)) {
      const n = step(idx + 1, 1, on), back = step(idx - 1, -1, on);
      if (n < ids.length) goTo(n); else if (back >= 0) goTo(back); else setFinished(true);
    }
    const fd = new FormData();
    fd.set("on", on ? "1" : "0");
    try { await setSkipUnverified(fd); } catch { setErr("The switch works for this set, but could not be saved for later."); }
  };

  // keyboard shortcuts
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.metaKey || e.ctrlKey || e.altKey) return;
      const opts = cur?.question.options ?? [];
      const k = e.key.toLowerCase();
      const n = "1234".indexOf(k) >= 0 ? Number(k) - 1 : "abcd".indexOf(k);
      if (!res && n >= 0 && n < opts.length && k.length === 1) { setSel(opts[n].key); return; }
      if (e.key === "Enter") { if (!res && sel) submit(sel); else if (res) go(1); return; }
      if (k === "n" || e.key === "ArrowRight") { go(1); return; }
      if (k === "p" || e.key === "ArrowLeft") { go(-1); return; }
      if (k === "s" && !res) { submit(null); return; }
      if (k === "g" && !res) setGuessed((x) => !x);
      if (k === "h" && cur?.question.hint) { setShowHint(true); setHintUsed(true); }
      if (k === "m") setMarked((m) => ({ ...m, [id]: !m[id] }));
      if (k === "l") setConf(1);
      if (k === "y") setConf(3);
      if (e.key === " " && !res) { e.preventDefault(); togglePause(); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [cur, res, sel, submit, go, id, togglePause]);

  const done = Object.keys(results).length;
  const correct = Object.values(results).filter((r) => r.correct).length;
  const target = ((cur?.question.examTier === 2 ? targetSecT2 : targetSec)[cur?.question.subject.code ?? ""] ?? 45) * 1000;

  // hard cap: when the target time is reached the question locks and whatever is selected is submitted
  const capHit = hardCap && !res && !paused && !!cur && elapsed >= target && !busy;
  useEffect(() => {
    if (!capHit) return;
    const t = setTimeout(() => submit(sel, true), 0); // submit from a callback, not during the effect body
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [capHit]);

  const similar = async () => {
    try {
      const out = await post(`/api/practice/${sessionId}/similar`, { questionId: id });
      if (!out.ids.length) { setErr("No unseen questions of this pattern or chapter are left."); return; }
      setBad((b) => new Set([...b, ...out.unverified]));
      setIds((x) => [...x.slice(0, idx + 1), ...out.ids, ...x.slice(idx + 1)]);
      setInjected((m) => ({ ...m, [id]: `${out.ids.length} similar (${out.basis}) added next` }));
    } catch (e) { setErr(String(e)); }
  };

  /** The two coloured buttons beside every question, before and after answering. Each one undoes itself. */
  const mark = async (what: "retire" | "bank") => {
    const st = cur?.state;
    try {
      const r = await post("/api/qa", what === "bank" ? { action: "bank", questionId: id, on: !st?.inBank } : { action: "retire", questionId: id });
      setCache((c) => ({ ...c, [id]: { ...c[id], state: { ...(c[id].state ?? { attempts: 0, color: "none", bookmarked: false }), ...(what === "bank" ? { inBank: r.inBank } : { retired: r.retired }) } } }));
    } catch (e) { setErr(String(e)); }
  };

  if (finished) return <Summary title={title} ids={visible.map((x) => x.q)} results={results} onBack={() => setFinished(false)} nextBatch={nextBatch} />;

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_300px]">
      <div className="min-w-0 space-y-3">
        {/* top bar */}
        <div className="card-flat flex flex-wrap items-center gap-3 px-3 py-2">
          <Link href="/practice" className="btn btn-ghost btn-sm"><ArrowLeft size={14} /></Link>
          <div className="min-w-48 flex-1 basis-0">
            <div className="truncate text-sm font-semibold">{title}</div>
            <div className="text-[11px] text-faint">Q {at + 1} of {visible.length} · {done} answered · {correct} correct{hide && visible.length < ids.length ? ` · ${ids.length - visible.length} unverified hidden` : ""}</div>
          </div>
          <button role="switch" aria-checked={hide} className={cx("btn btn-sm", hide && "!border-ok/60")} onClick={toggleHide} title="Unverified = the wording or options may be wrong. The switch applies to every tab."><SwitchFace on={hide}>Hide unverified{!hide && bad.size > 0 ? ` (${bad.size})` : ""}</SwitchFace></button>
          {hardCap && <span className="chip chip-red" title="The question locks at the target time"><Timer size={11} /> hard cap</span>}
          <button className="btn btn-ghost btn-sm" onClick={() => setSilent((x) => !x)} title={silent ? "Show the timer" : "Silent timer: hide the running clock"}>{silent ? <EyeOff size={14} /> : <Eye size={14} />}</button>
          <div className={cx("rounded-lg px-2.5 py-1 font-mono text-sm tabular-nums", !res && elapsed > target ? "bg-bad/15 text-bad" : "bg-panel-2 text-text")} title={`Target ${target / 1000}s${cur?.question.examTier === 2 ? " (Tier-II pace)" : " (Tier-I pace)"}`}>
            {res || !silent ? fmtTime(res ? res.timeMs : elapsed) : "•:••"}<span className="text-faint"> / {target / 1000}s</span>
          </div>
          {!res && <button className="btn btn-ghost btn-sm" onClick={togglePause} title="Pause (space)">{paused ? <Play size={14} /> : <Pause size={14} />}</button>}
          <button className="btn btn-ghost btn-sm xl:hidden" onClick={() => setPalette((p) => !p)}>Palette <ChevronDown size={14} /></button>
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-panel-2"><div className="h-full brand-bar transition-all" style={{ width: `${((at + 1) / visible.length) * 100}%` }} /></div>

        {!cur || (res && !cur.solution) ? (
          <div className="card grid h-64 place-items-center text-sm text-muted">{err ?? "Loading question…"}</div>
        ) : paused ? (
          <div className="card grid h-64 place-items-center text-center"><div><div className="font-semibold">Paused</div><button className="btn btn-primary mt-3" onClick={togglePause}><Play size={14} /> Resume</button></div></div>
        ) : (
          <div className="card rise p-4 md:p-6" key={id}>
            <div className="mb-3 flex flex-wrap items-center gap-1.5 text-xs">
              <span className="chip"><SubjectDot code={cur.question.subject.code} />{cur.question.subject.name}</span>
              {cur.question.chapter && <span className="chip">{cur.question.chapter.name}</span>}
              {cur.question.patterns.slice(0, 2).map((p) => <span key={p.pattern.id} className="chip chip-violet">{p.pattern.name}</span>)}
              {cur.question.examYear && <span className="chip">{cur.question.examYear}</span>}
              {cur.state?.attempts ? <span className="chip">seen {cur.state.attempts}×</span> : <span className="chip chip-info">new</span>}
              {(cur.question.textStatus === "NEEDS_REVIEW" || cur.question.optionsStatus === "NEEDS_REVIEW") && <span className="chip chip-yellow">text unverified</span>}
              <span className="ml-auto font-mono text-[10.5px] text-faint">{cur.question.code}</span>
            </div>
            <div className="flex flex-col-reverse gap-3 md:flex-row md:items-start md:gap-5">
              <div className="min-w-0 flex-1 text-[16.5px] leading-relaxed"><Md>{cur.question.text}</Md></div>
              <div className="flex shrink-0 flex-wrap gap-2 md:w-44 md:flex-col">
                <button className="btn btn-sm btn-retire" aria-pressed={!!cur.state?.retired} onClick={() => mark("retire")} title="Mastered for good: it will not come back in revision or as a new question. Press again to undo."><Archive size={14} /> {cur.state?.retired ? "Retired (undo)" : "Retire"}</button>
                <button className="btn btn-sm btn-upsolve" aria-pressed={!!cur.state?.inBank} onClick={() => mark("bank")} title="Keep it in the Up-solve tab to practise again. The revision schedule does not change. Press again to undo.">{cur.state?.inBank ? <ListChecks size={14} /> : <ListPlus size={14} />} {cur.state?.inBank ? "In Up-solve (undo)" : "Add to Up-solve"}</button>
              </div>
            </div>
            {cur.diagram && <img src={cur.diagram} alt="diagram" className="mt-3 max-h-80 rounded-lg border hairline" />}
            {cur.question.hasDiagram && !cur.diagram && !!cur.pageImage && (
              <button className="chip chip-yellow mt-2" onClick={() => setShowPage(true)}><FileImage size={12} /> This question has a figure — view the original page</button>
            )}
            {cur.question.examRaw && <div className="mt-2 text-xs text-faint">{cur.question.examRaw}</div>}

            <div className="mt-4 grid gap-2">
              {cur.question.options.map((o, i) => {
                const st = res
                  ? o.key === cur.solution?.correctKey ? "correct" : o.key === res.selected ? "wrong" : undefined
                  : sel === o.key ? "selected" : undefined;
                return (
                  <button key={o.key} className="opt" data-state={st} disabled={!!res} onClick={() => setSel(o.key)} onDoubleClick={() => !res && submit(o.key)}>
                    <span className="kbd">{LETTER[i]}</span>
                    <span className="min-w-0 flex-1 pt-0.5"><Md>{o.text}</Md></span>
                    {st === "correct" && <Check size={18} className="text-ok" />}
                    {st === "wrong" && <X size={18} className="text-bad" />}
                  </button>
                );
              })}
            </div>

            {showHint && cur.question.hint && <div className="mt-3 rounded-lg border border-warn/40 bg-warn/10 p-3 text-sm"><Md>{cur.question.hint}</Md></div>}
            {err && <p className="mt-3 text-sm text-bad">{err}</p>}

            {!res ? (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t hairline pt-4">
                <div className="flex overflow-hidden rounded-lg border hairline text-xs font-semibold" title="Confidence (L = low, Y = high)">
                  {([1, 2, 3] as const).map((c) => (
                    <button key={c} onClick={() => setConf(c)} className={cx("px-2.5 py-1.5", conf === c ? "bg-violet-2 text-white" : "text-muted hover:bg-panel-2")}>
                      {c === 1 ? "Unsure" : c === 2 ? "Fairly sure" : "Certain"}
                    </button>
                  ))}
                </div>
                <label className="chip cursor-pointer select-none" title="G"><input type="checkbox" checked={guessed} onChange={(e) => setGuessed(e.target.checked)} className="accent-[var(--crimson)]" /> Guessed</label>
                {cur.question.hint && <button className="btn btn-ghost btn-sm" onClick={() => { setShowHint(true); setHintUsed(true); }}><Lightbulb size={14} /> Hint</button>}
                <button className={cx("btn btn-ghost btn-sm", marked[id] && "border-warn text-warn")} onClick={() => setMarked((m) => ({ ...m, [id]: !m[id] }))}><Flag size={14} /> Mark</button>
                <div className="ml-auto flex gap-2">
                  <button className="btn btn-ghost btn-sm" onClick={() => submit(null)} disabled={busy} title="S — counts as unsolved"><SkipForward size={14} /> Can&apos;t solve</button>
                  <button className="btn btn-primary" onClick={() => sel && submit(sel)} disabled={!sel || busy}>{busy ? "Saving…" : "Submit"} <span className="kbd border-white/30 bg-white/10 text-white">↵</span></button>
                </div>
              </div>
            ) : (
              <Feedback key={`fb-${id}`} q={cur} res={res} onNext={() => go(1)} onShowPage={() => setShowPage(true)} target={target} onSimilar={similar} injected={injected[id]} />
            )}

            {showPage && cur.pageImage && (
              <div className="mt-4 rounded-xl border hairline p-2">
                <div className="mb-2 flex items-center justify-between text-xs text-muted"><span>Original PDF page {cur.question.sourcePage}</span><button className="btn btn-ghost btn-sm" onClick={() => setShowPage(false)}><X size={12} /></button></div>
                { }
                <img src={cur.pageImage} alt={`page ${cur.question.sourcePage}`} className="w-full rounded-lg" />
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between">
          <button className="btn btn-ghost btn-sm" onClick={() => go(-1)} disabled={at === 0}><ArrowLeft size={14} /> Prev</button>
          <div className="hidden text-[11px] text-faint md:block">A–D / 1–4 select · ↵ submit · S can&apos;t solve · G guessed · L/Y confidence · H hint · M mark · N/→ next · space pause</div>
          <button className="btn btn-ghost btn-sm" onClick={() => go(1)}>{at === visible.length - 1 ? "Finish" : "Next"} <ArrowRight size={14} /></button>
        </div>
      </div>

      {/* palette */}
      <aside className={cx("card h-fit p-3 xl:sticky xl:top-20", !palette && "hidden xl:block")}>
        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-muted"><span>Question palette</span><span>{done}/{visible.length}</span></div>
        <div className="scroll-thin grid max-h-[60vh] grid-cols-8 gap-1 overflow-y-auto xl:grid-cols-6">
          {visible.map(({ q: qid, i }, n) => {
            const r = results[qid];
            const c = r ? (r.correct ? "bg-ok/80 text-white" : r.selected == null ? "bg-faint/40" : r.correct === null ? "bg-info/70 text-white" : "bg-bad/80 text-white") : marked[qid] ? "bg-warn/70 text-black" : "bg-panel-2 text-muted";
            return (
              <button key={qid} onClick={() => goTo(i)} className={cx("h-8 rounded-md text-[11px] font-bold tabular-nums", c, i === idx && "ring-2 ring-violet")}>{n + 1}</button>
            );
          })}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-1 text-[10.5px] text-muted">
          <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-ok" />correct</span>
          <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-bad" />wrong</span>
          <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-faint" />unsolved</span>
          <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-warn" />marked</span>
        </div>
        <button className="btn btn-violet btn-sm mt-3 w-full" onClick={() => setFinished(true)}>End session & summary</button>
      </aside>
    </div>
  );
}

function Feedback({ q, res, onNext, onShowPage, target, onSimilar, injected }: { q: Loaded; res: Result; onNext: () => void; onShowPage: () => void; target: number; onSimilar: () => void; injected?: string }) {
  const sol = q.solution;
  const [cat, setCat] = useState<string | null>(null);
  const [why, setWhy] = useState("");
  const [trap, setTrap] = useState("");
  const [saved, setSaved] = useState<string | null>(null);
  const [note, setNote] = useState(q.note ?? "");
  const [bm, setBm] = useState(!!q.state?.bookmarked);
  const [tags, setTags] = useState<string[]>(q.state?.bookmarkTags ?? []);
  const bank = !!q.state?.inBank; // kept by the player, so it is still right after moving away and back
  const [longM, setLongM] = useState(!!q.state?.longMethod);
  const [showAlt, setShowAlt] = useState(false);
  const wrong = res.correct === false || res.selected == null;
  const [errOpen, setErrOpen] = useState(wrong);

  const saveErr = async () => {
    if (!cat) return;
    await post("/api/qa", { action: "error", questionId: q.question.id, category: cat, note: why, remember: why, trap, origin: "manual" });
    setSaved("Saved in your Error Notebook");
  };
  const saveNote = async () => { await post("/api/qa", { action: "note", questionId: q.question.id, body: note }); setSaved("Note saved"); };
  const toggleBm = async () => { const r = await post("/api/qa", { action: "bookmark", questionId: q.question.id }); setBm(r.bookmarked); if (!r.bookmarked) setTags([]); };
  const toggleTag = async (t: string) => {
    const next = tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t];
    const r = await post("/api/qa", { action: "bookmark", questionId: q.question.id, tags: next });
    setTags(r.tags); setBm(r.bookmarked);
  };
  const card = async () => { await post("/api/qa", { action: "flashcard", questionId: q.question.id }); setSaved("Flashcard created"); };
  const longMethod = async () => { const r = await post("/api/qa", { action: "long-method", questionId: q.question.id }); setLongM(r.longMethod); setSaved(r.longMethod ? "Queued for the speed drill until you solve it in time" : "Long-method flag removed"); };

  const pat = sol?.patterns[0]?.pattern;
  return (
    <div className="mt-4 space-y-3 border-t hairline pt-4">
      <div className={cx("flex flex-wrap items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold",
        res.correct ? "bg-ok/12 text-ok" : res.correct === null && res.selected ? "bg-info/12 text-info" : "bg-bad/12 text-bad")}>
        {res.correct ? <Check size={16} /> : <X size={16} />}
        {res.capped ? "Time cap reached · " : ""}{res.correct ? "Correct" : res.selected == null ? "Marked as unsolved" : res.correct === null ? "Recorded: this question has no confirmed answer key" : "Incorrect"}
        <span className="font-normal text-muted">· {fmtTime(res.timeMs)}{res.correct && res.timeMs > target * 1.5 ? " (slow — speed drill queued)" : ""}</span>
        {res.outcome && <span className="ml-auto text-xs font-normal text-muted">next review {relDays(res.outcome.intervalDays)}</span>}
      </div>
      {res.error && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <NotebookPen size={13} className="text-violet" />
          {res.error.resolved ? <span className="text-ok">Error Notebook: proven fixed, marked green.</span>
            : <span>Error Notebook: <b className={res.error.severity === "red" ? "text-bad" : "text-warn"}>{res.error.severity}</b>{res.error.relapsed ? " (relapsed)" : ""}. {wrong ? "Added automatically; tag the reason below." : "Kept open until you prove it with clean answers."}</span>}
        </div>
      )}
      {wrong && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-violet/30 bg-violet/5 px-3 py-2 text-sm">
          <Copy size={14} className="text-violet" />
          {injected ? <span className="text-ok">{injected}</span> : <><span className="flex-1">Check it stuck: try 2 unseen PYQs of the same pattern right now.</span><button className="btn btn-violet btn-sm" onClick={onSimilar}>Test me on 2 similar</button></>}
        </div>
      )}

      {sol?.answerNote && <div className="rounded-lg border border-warn/40 bg-warn/10 px-3 py-2 text-sm text-warn">{sol.answerNote}</div>}
      {sol?.reviewNote && <div className="rounded-lg border border-warn/30 bg-warn/5 px-3 py-2 text-xs text-muted">⚠ Verification note: {sol.reviewNote}</div>}

      {pat && (pat.approach || pat.shortcuts) && (
        <div className="rounded-xl border border-violet/30 bg-violet/5 p-3 text-sm">
          <div className="mb-1 flex items-center justify-between"><span className="text-xs font-bold uppercase tracking-wider text-violet">Pattern · {pat.name}</span><Link href={`/patterns/${pat.slug}`} className="text-xs text-violet hover:underline">open →</Link></div>
          <Md>{pat.approach}</Md>
          {pat.shortcuts && <Md>{`**Shortcut:** ${pat.shortcuts}`}</Md>}
          {pat.traps && <Md>{`**Trap:** ${pat.traps}`}</Md>}
        </div>
      )}

      <div className="rounded-xl border hairline bg-panel-2/40 p-3">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">Solution</span>
          <span className="chip">{originLabel(sol?.solutionOrigin)}</span>
          <span className="chip">{statusLabel(sol?.solutionStatus)}</span>
          {sol?.solutionPage && <span className="text-[11px] text-faint">book p.{sol.solutionPage}</span>}
        </div>
        {sol?.solution ? <Md>{sol.solution}</Md> : <p className="text-sm text-muted">No solution stored yet for this question. It is listed in the Verification queue; you can write one there or generate a draft with AI (optional).</p>}
        {sol?.shortMethod && <div className="mt-2 rounded-lg bg-panel p-2 text-sm"><Md>{`**Fastest method:** ${sol.shortMethod}`}</Md></div>}
        {sol?.altSolution && (
          <div className="mt-2">
            <button className="text-xs font-semibold text-violet" onClick={() => setShowAlt((s) => !s)}>{showAlt ? "Hide" : "Show"} alternative method</button>
            {showAlt && <Md>{sol.altSolution}</Md>}
          </div>
        )}
        {sol?.theory?.length ? (
          <div className="mt-2 flex flex-wrap gap-1.5">{sol.theory.map((t) => <Link key={t.theory.id} href={`/theory/${t.theory.slug}`} className="chip chip-violet">{t.theory.title}</Link>)}</div>
        ) : null}
      </div>

      <div className="rounded-xl border hairline p-3">
        <button className="flex w-full items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted" onClick={() => setErrOpen((o) => !o)}>
          <NotebookPen size={13} /> {wrong ? "Why did this go wrong?" : "Add to Error Notebook with your own reason"} <ChevronDown size={13} className="ml-auto" />
        </button>
        {errOpen && <>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {ERR.map(([k, l]) => <button key={k} onClick={() => setCat(k)} className={cx("chip cursor-pointer", cat === k && "chip-red")}>{l}</button>)}
            <button onClick={() => setCat("OTHER")} className={cx("chip cursor-pointer", cat === "OTHER" && "chip-red")}>Other</button>
          </div>
          {cat && (
            <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <input className="input" placeholder="My fix: what to do next time" value={why} onChange={(e) => setWhy(e.target.value)} />
              <input className="input" placeholder="Trap: what fooled me (optional)" value={trap} onChange={(e) => setTrap(e.target.value)} />
              <button className="btn btn-violet btn-sm" onClick={saveErr}>Save</button>
            </div>
          )}
        </>}
      </div>

      <details className="rounded-xl border hairline p-3">
        <summary className="flex cursor-pointer items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted"><StickyNote size={13} /> Personal note</summary>
        <textarea className="textarea mt-2 min-h-20" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Your own words: the trick, the trap, the fact." />
        <button className="btn btn-ghost btn-sm mt-2" onClick={saveNote}>Save note</button>
      </details>

      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-muted">Bookmark as:</span>
        {BOOKMARK_TAGS.map((t) => <button key={t} onClick={() => toggleTag(t)} className={cx("chip cursor-pointer", tags.includes(t) && "chip-violet")}>{t}</button>)}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn btn-ghost btn-sm" onClick={toggleBm}>{bm ? <BookmarkCheck size={14} className="text-violet" /> : <Bookmark size={14} />} {bm ? "Bookmarked" : "Bookmark"}</button>
        <button className="btn btn-ghost btn-sm" onClick={card}><Plus size={14} /> Flashcard</button>
        {/* read before this answer, attempts = times solved again, this one included; for a reopened set it already counts this one */}
        {bank && <span className="chip chip-violet">revised {Math.max(0, (q.state?.attempts ?? 0) - (res.restored ? 1 : 0))}×</span>}
        {res.correct && <button className={cx("btn btn-ghost btn-sm", longM && "border-warn text-warn")} onClick={longMethod} title="Solved, but with a long method: practise it again in the speed drill"><Timer size={14} /> {longM ? "Long method ✓" : "Solved via long method"}</button>}
        {q.pageImage && <button className="btn btn-ghost btn-sm" onClick={onShowPage}><Eye size={14} /> Original page</button>}
        <Link href={`/questions/${q.question.id}`} className="btn btn-ghost btn-sm">Details & history</Link>
        {saved && <span className="text-xs text-ok">{saved}</span>}
        <button className="btn btn-primary ml-auto" onClick={onNext}>Next <span className="kbd border-white/30 bg-white/10 text-white">↵</span></button>
      </div>
    </div>
  );
}

function Summary({ title, ids, results, onBack, nextBatch }: { title: string; ids: string[]; results: Record<string, Result>; onBack: () => void; nextBatch?: string | null }) {
  const r = Object.values(results);
  const c = r.filter((x) => x.correct).length;
  const w = r.filter((x) => x.correct === false).length;
  const u = r.filter((x) => x.selected == null).length;
  const t = r.reduce((a, x) => a + x.timeMs, 0);
  const wrongIds = ids.filter((id) => results[id] && !results[id].correct);
  const acc = useMemo(() => (c + w ? Math.round((100 * c) / (c + w)) : 0), [c, w]);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="card p-6 text-center">
        <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet">Session complete</div>
        <h1 className="mt-1 font-display text-2xl font-bold">{title}</h1>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div className="card-flat p-3"><div className="text-2xl font-bold">{r.length}</div><div className="text-xs text-muted">answered</div></div>
          <div className="card-flat p-3"><div className="text-2xl font-bold text-ok">{c}</div><div className="text-xs text-muted">correct</div></div>
          <div className="card-flat p-3"><div className="text-2xl font-bold text-bad">{w}</div><div className="text-xs text-muted">wrong</div></div>
          <div className="card-flat p-3"><div className="text-2xl font-bold">{u}</div><div className="text-xs text-muted">unsolved</div></div>
          <div className="card-flat p-3"><div className="text-2xl font-bold">{acc}%</div><div className="text-xs text-muted">accuracy</div></div>
        </div>
        <p className="mt-4 text-sm text-muted">Time {fmtTime(t)} · avg {r.length ? Math.round(t / r.length / 1000) : 0}s per question. Every attempt is saved and scheduled for revision.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button className="btn btn-ghost" onClick={onBack}>Back to questions</button>
          {wrongIds.length > 0 && <Link className="btn btn-violet" href={`/errors`}>Review mistakes in the Error Notebook</Link>}
          {nextBatch && <a className="btn btn-violet" href={nextBatch}>Next batch →</a>}
          <Link className="btn btn-ghost" href="/">Command Centre</Link>
          <Link className="btn btn-primary" href="/goal">Goal Tracker</Link>
        </div>
      </div>
    </div>
  );
}

const fmtTime = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
const relDays = (d: number) => (d < 1 ? "later today/tomorrow" : d < 1.5 ? "tomorrow" : `in ${Math.round(d)} days`);
const originLabel = (o?: string | null) => ({ pdf: "from Kiran book", ai: "AI draft", manual: "written by you", curated: "curated", external: "external source (published paper solution)" } as Record<string, string>)[o ?? ""] ?? "—";
const statusLabel = (s?: string) => ({ EXTRACTED: "extracted, not independently verified", VERIFIED: "verified", VERIFIED_PDF: "verified vs PDF", GENERATED: "unverified draft", NEEDS_REVIEW: "needs review", MISSING: "missing" } as Record<string, string>)[s ?? ""] ?? s ?? "";

"use client";
import { Check, ChevronDown, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

export type MsOption = { value: string; label: string; group?: string };

/** Checkbox dropdown that submits as repeated GET params (name=a&name=b). */
export function MultiSelect({ name, options, defaultValues = [], placeholder, className }: {
  name: string; options: MsOption[]; defaultValues?: string[]; placeholder: string; className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState<string[]>(defaultValues);
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  // tell the surrounding form something changed (live match counts listen for this)
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    box.current?.closest("form")?.dispatchEvent(new Event("change", { bubbles: true }));
  }, [sel]);

  const shown = useMemo(() => options.filter((o) => !q || o.label.toLowerCase().includes(q.toLowerCase()) || o.group?.toLowerCase().includes(q.toLowerCase())), [options, q]);
  const groups = useMemo(() => {
    const m = new Map<string, MsOption[]>();
    for (const o of shown) m.set(o.group ?? "", [...(m.get(o.group ?? "") ?? []), o]);
    return [...m.entries()];
  }, [shown]);
  const toggle = (v: string) => setSel((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]));
  const label = sel.length === 0 ? placeholder : sel.length === 1 ? options.find((o) => o.value === sel[0])?.label ?? sel[0] : `${sel.length} selected`;

  return (
    <div ref={box} className={`relative ${className ?? ""}`}>
      {sel.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
      <button type="button" onClick={() => setOpen((o) => !o)} className="input flex !py-2 items-center gap-2 text-left" aria-label={placeholder}>
        <span className={`min-w-0 flex-1 truncate ${sel.length ? "" : "text-muted"}`}>{label}</span>
        {sel.length > 0 && <span role="button" tabIndex={0} onClick={(e) => { e.stopPropagation(); setSel([]); }} className="text-faint hover:text-bad" title="Clear"><X size={14} /></span>}
        <ChevronDown size={14} className="text-faint" />
      </button>
      {open && (
        <div className="absolute z-40 mt-1 max-h-80 w-full min-w-64 overflow-hidden rounded-xl border hairline bg-panel shadow-xl">
          {options.length > 8 && <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="input m-2 !w-[calc(100%-16px)] !py-1.5 text-sm" />}
          <div className="scroll-thin max-h-64 overflow-y-auto px-1 pb-2">
            {groups.map(([g, os]) => (
              <div key={g}>
                {g && <div className="px-2 pt-2 text-[10px] font-bold uppercase tracking-wider text-faint">{g}</div>}
                {os.map((o) => (
                  <button type="button" key={o.value} onClick={() => toggle(o.value)} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-panel-2">
                    <span className={`grid h-4 w-4 shrink-0 place-items-center rounded border ${sel.includes(o.value) ? "border-violet bg-violet text-white" : "border-line-2"}`}>{sel.includes(o.value) && <Check size={11} />}</span>
                    <span className="truncate">{o.label}</span>
                  </button>
                ))}
              </div>
            ))}
            {!shown.length && <div className="px-3 py-2 text-sm text-muted">No match.</div>}
          </div>
        </div>
      )}
    </div>
  );
}

/** Shows how many questions the surrounding form's filters match, updating as they change. */
export function MatchCount({ base = "/api/questions/count", extra = "" }: { base?: string; extra?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState<number | null>(null);
  const [text, setText] = useState<{ unverified: number; skipped: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    let t: ReturnType<typeof setTimeout>;
    let ctl: AbortController | null = null;
    const run = () => {
      clearTimeout(t);
      t = setTimeout(async () => {
        ctl?.abort();
        ctl = new AbortController();
        const qs = new URLSearchParams(new FormData(form) as unknown as string[][]);
        setBusy(true);
        try {
          const r = await fetch(`${base}?${qs}${extra}`, { signal: ctl.signal });
          if (r.ok) { const j = await r.json(); setN(j.count); setText(j); }
        } catch { /* aborted */ } finally { setBusy(false); }
      }, 250);
    };
    run();
    form.addEventListener("change", run);
    form.addEventListener("input", run);
    return () => { form.removeEventListener("change", run); form.removeEventListener("input", run); clearTimeout(t); };
  }, [base, extra]);
  return (<>
    <span ref={ref} className={`chip ${n === 0 ? "chip-red" : n != null && n < 10 ? "chip-yellow" : "chip-green"}`} title="Questions matching these filters (answerable ones only)">
      {n == null ? "counting…" : `${n.toLocaleString("en-IN")} match${busy ? "…" : ""}`}
    </span>
    {!!text?.unverified && <span className="chip chip-yellow" title="Questions whose text or options still need checking">{text.unverified.toLocaleString("en-IN")} unverified {text.skipped ? "skipped" : "included"}</span>}
  </>);
}

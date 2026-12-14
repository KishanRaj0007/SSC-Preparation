"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Md } from "./markdown";

type Q = { id: string; text: string; options: { key: string; text: string }[]; diagram: string | null };

export function ReattemptForm({ id, questions }: { id: string; questions: Q[] }) {
  const router = useRouter();
  const [ans, setAns] = useState<Record<string, string | null>>({});
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    const res = await fetch(`/api/mocks/${id}/reattempt`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers: Object.fromEntries(questions.map((q) => [q.id, ans[q.id] ?? null])) }) });
    setBusy(false);
    if (res.ok) router.push(`/mocks/${id}/result`);
    else alert("Could not save. Try again.");
  };
  return (
    <div className="space-y-3">
      {questions.map((q, i) => (
        <div key={q.id} className="card p-5">
          <div className="mb-2 text-xs text-muted">{i + 1} of {questions.length}</div>
          <Md>{q.text}</Md>
          {q.diagram && <img src={q.diagram} alt="Diagram" className="mt-3 max-h-72 rounded border border-line" />}
          <div className="mt-3 space-y-2">
            {q.options.map((o) => (
              <button key={o.key} onClick={() => setAns((a) => ({ ...a, [q.id]: a[q.id] === o.key ? null : o.key }))} className="opt flex w-full items-start text-left" data-state={ans[q.id] === o.key ? "selected" : undefined}>
                <b className="mr-2 shrink-0">({o.key})</b><span className="min-w-0 flex-1"><Md>{o.text}</Md></span>
              </button>
            ))}
          </div>
        </div>
      ))}
      <div className="flex justify-end"><button disabled={busy} onClick={submit} className="btn btn-primary">{busy ? "Saving…" : `Finish second pass (${Object.values(ans).filter(Boolean).length}/${questions.length} answered)`}</button></div>
    </div>
  );
}

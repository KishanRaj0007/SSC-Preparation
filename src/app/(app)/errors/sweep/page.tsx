import Link from "next/link";
import { Md } from "@/components/markdown";
import { Empty, PageHeader, SubjectDot } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";
import { ERROR_LABEL } from "@/lib/constants";
import { db } from "@/lib/db";
import { errorQuery, errorWhere, ESP } from "@/lib/error-query";

export const metadata = { title: "Pre-exam error sweep" };

/** Rapid sweep: one mistake per screen with your wrong choice, the answer, your fix and the trap. No grading. */
export default async function Sweep({ searchParams }: { searchParams: Promise<ESP> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const i = Math.max(0, Number(sp.i ?? 0) || 0);
  const where = errorWhere(user.id, sp, settingsOf(user).skipUnverified);
  const [total, e] = await Promise.all([
    db.errorEntry.count({ where }),
    db.errorEntry.findFirst({ where, orderBy: [{ severity: "asc" }, { wrongCount: "desc" }, { id: "asc" }], skip: i, include: { question: { select: { id: true, text: true, options: true, correctKey: true, solution: true, subject: { select: { code: true } }, chapter: { select: { name: true } } } } } }),
  ]);
  const q = errorQuery(sp, ["i"]);
  if (!e) return <div className="space-y-4"><PageHeader kicker="Error Notebook" title="Pre-exam sweep" /><Empty title={total ? "Sweep finished" : "Nothing to sweep"}><Link href={`/errors?${q}`} className="text-violet">Back to the notebook</Link></Empty></div>;
  const opts = e.question.options as { key: string; text: string }[];
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageHeader kicker="Error Notebook · rapid sweep" title={`${i + 1} of ${total}`} subtitle="Read, recall the fix, move on. Use the arrow links below or the keyboard Tab + Enter." />
      <div className="card space-y-3 p-5">
        <div className="flex items-center gap-2 text-xs text-muted"><SubjectDot code={e.question.subject.code} /> {e.question.chapter?.name} <span className="chip ml-auto">{ERROR_LABEL[e.category]}</span><span className={`chip ${e.severity === "red" ? "chip-red" : "chip-yellow"}`}>{e.severity}</span></div>
        <Md>{e.question.text}</Md>
        <ul className="space-y-1 text-sm">{opts.map((o) => <li key={o.key} className={o.key === e.question.correctKey ? "text-ok font-medium" : o.key === e.lastWrongKey ? "text-bad line-through" : "text-muted"}>({o.key}) <Md className="inline">{o.text}</Md></li>)}</ul>
        {(e.remember || e.trap) && <div className="rounded-lg border hairline bg-panel-2 p-3 text-sm">{e.remember && <p><b>My fix:</b> {e.remember}</p>}{e.trap && <p className="mt-1"><b>Trap:</b> {e.trap}</p>}</div>}
        {!e.remember && e.question.solution && <details className="text-sm"><summary className="cursor-pointer text-violet">Solution</summary><Md>{e.question.solution}</Md></details>}
      </div>
      <div className="flex justify-between">
        {i > 0 ? <Link href={`/errors/sweep?${q}&i=${i - 1}`} className="btn btn-ghost">← Previous</Link> : <span />}
        <Link href={`/errors/sweep?${q}&i=${i + 1}`} className="btn btn-primary" autoFocus>Next →</Link>
      </div>
    </div>
  );
}

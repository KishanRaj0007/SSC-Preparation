import Link from "next/link";
import { TextFilter } from "@/components/text-filter";
import { Bar, Card, Empty, PageHeader, SUBJECT_SHORT, SubjectDot, VChip, fmt } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { buildWhere, QFilter } from "@/lib/questions";
import { plain } from "@/lib/plain";
import { textStatusByChapter } from "@/lib/text-status";

export const metadata = { title: "Verification queue" };
const TABS: [NonNullable<QFilter["verification"]>, string][] = [["text_unverified", "Text unverified"], ["needs_review", "Needs review (any part)"], ["answer_missing", "Answer missing"], ["unresolved", "Unresolved"], ["solution_missing", "Solution missing"], ["ai", "AI-drafted (unverified)"]];

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ tab?: string; subject?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const byChapter = sp.tab === "chapters";
  const tab = (TABS.find(([k]) => k === sp.tab)?.[0] ?? "text_unverified") as QFilter["verification"];
  const counts = await Promise.all(TABS.map(async ([k]) => db.question.count({ where: await buildWhere(user.id, { verification: k, includeDuplicates: true }) })));
  const where = await buildWhere(user.id, { verification: tab, includeDuplicates: true, subject: sp.subject as QFilter["subject"] });
  const chapters = byChapter ? await textStatusByChapter() : [];
  const rows = byChapter ? [] : await db.question.findMany({
    where, take: 60, orderBy: [{ documentId: "asc" }, { sourcePage: "asc" }],
    select: { id: true, code: true, text: true, reviewNote: true, answerNote: true, sourcePage: true, answerStatus: true, textStatus: true, optionsStatus: true, subject: { select: { code: true } } },
  });
  return (
    <div className="space-y-5">
      <PageHeader kicker="Data quality" title="Verification queue" subtitle="Nothing here is guessed. Open an item, compare with the original page image, correct it, and mark it verified." />
      <div className="flex flex-wrap gap-2"><Link href="/review?tab=chapters" className={`chip ${byChapter ? "chip-violet" : ""}`}>Unverified by chapter</Link>{TABS.map(([k, l], i) => <Link key={k} href={`/review?tab=${k}`} className={`chip ${!byChapter && tab === k ? "chip-violet" : ""}`}>{l} · {fmt(counts[i])}</Link>)}</div>
      {byChapter ? <ByChapter rows={chapters} /> : rows.length === 0 ? <Empty title="Queue empty" /> : (
        <ul className="card divide-y divide-line">
          {rows.map((q) => (
            <li key={q.id}>
              <Link href={`/questions/${q.id}?edit=1`} className="block p-3 hover:bg-panel-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted"><SubjectDot code={q.subject.code} /><span className="font-mono">{q.code}</span>{q.sourcePage && <span>p.{q.sourcePage}</span>}
                  <span className="ml-auto flex gap-1"><VChip label="Text" status={q.textStatus} /><VChip label="Opt" status={q.optionsStatus} /><VChip label="Ans" status={q.answerStatus} /></span></div>
                <div className="mt-1 line-clamp-2 text-sm">{plain(q.text)}</div>
                {(q.reviewNote || q.answerNote) && <div className="mt-1 text-xs text-warn">{q.reviewNote ?? q.answerNote}</div>}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {!byChapter && counts[TABS.findIndex(([k]) => k === tab)] > 60 && <Link href={`/practice?verification=${tab}&dupes=1#questions`} className="text-sm text-violet">See all in the question bank →</Link>}
    </div>
  );
}

/** Unverified and unreadable questions of every chapter, worst first within each subject. Repeats are counted once. */
function ByChapter({ rows }: { rows: Awaited<ReturnType<typeof textStatusByChapter>> }) {
  const sum = (rs: typeof rows, k: "total" | "unverified" | "unreadable") => rs.reduce((a, r) => a + r[k], 0);
  const list = (r: (typeof rows)[number], v: string) => `/practice?${new URLSearchParams({ ...(r.id ? { chapter: r.id } : { subject: r.subject }), verification: v })}#questions`;
  return (
    <div className="space-y-5">
      <TextFilter where="that practice can serve" />
      <p className="text-sm text-muted">
        <b className="text-text">{fmt(sum(rows, "unverified"))}</b> of {fmt(sum(rows, "total"))} questions (repeats counted once) have <b className="text-warn">unverified text</b>: the wording or the options came out unclear and may be wrong. You can meet these while practising, unless you skip them.
        {" "}<b className="text-text">{fmt(sum(rows, "unreadable"))}</b> more are <b className="text-bad">unreadable</b> (for example, their passage is missing). Practice never serves those. Open a number to see the questions; once you correct and verify one, it leaves this list.
      </p>
      {Object.keys(SUBJECT_SHORT).map((code) => {
        const mine = rows.filter((r) => r.subject === code);
        const bad = mine.filter((r) => r.unverified || r.unreadable).sort((a, b) => b.unverified - a.unverified || b.unreadable - a.unreadable);
        const max = Math.max(1, ...bad.map((r) => r.unverified));
        if (!mine.length) return null;
        return (
          <Card key={code} title={<span className="flex items-center gap-2"><SubjectDot code={code} /> {SUBJECT_SHORT[code]}</span>}
            action={<span className="flex gap-1.5"><span className="chip chip-yellow">{fmt(sum(mine, "unverified"))} unverified</span><span className="chip chip-red">{fmt(sum(mine, "unreadable"))} unreadable</span></span>}>
            {bad.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] table-fixed text-sm">
                  <colgroup><col /><col className="w-24" /><col className="w-40" /><col className="w-28" /><col className="w-28" /></colgroup>
                  <thead className="text-left text-xs text-muted"><tr><th className="py-1">Chapter</th><th className="text-right">Questions</th><th className="pl-6">Unverified text</th><th className="text-right">Share</th><th className="text-right">Unreadable</th></tr></thead>
                  <tbody>{bad.map((r) => (
                    <tr key={r.id ?? "none"} className="border-t border-line">
                      <td className="py-1.5 pr-2 font-medium">{r.name ?? "No chapter"}</td>
                      <td className="text-right tabular-nums text-muted">{fmt(r.total)}</td>
                      <td className="pl-6">{r.unverified ? <Link prefetch={false} href={list(r, "text_unverified")} className="flex items-center gap-2 hover:text-violet" title={`${r.text} with unverified wording, ${r.options} with unverified options (a question can have both)`}><b className="w-8 text-right tabular-nums text-warn">{r.unverified}</b><Bar className="flex-1" value={r.unverified} max={max} tone="yellow" /></Link> : <span className="inline-block w-8 text-right text-faint">0</span>}</td>
                      <td className="text-right tabular-nums text-muted">{r.unverified ? `${((100 * r.unverified) / r.total).toFixed(1)}%` : "—"}</td>
                      <td className="text-right tabular-nums">{r.unreadable ? <Link prefetch={false} href={list(r, "unresolved")} className="text-bad hover:underline">{fmt(r.unreadable)}</Link> : <span className="text-faint">0</span>}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
            <p className={`text-xs text-muted ${bad.length ? "mt-3" : ""}`}>{bad.length ? `${mine.length - bad.length} other chapters have none.` : "Every chapter is clean."}</p>
          </Card>
        );
      })}
    </div>
  );
}

import Link from "next/link";
import { Empty, PageHeader, SubjectDot, VChip, fmt } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { buildWhere, QFilter } from "@/lib/questions";
import { plain } from "@/lib/plain";

export const metadata = { title: "Verification queue" };
const TABS: [NonNullable<QFilter["verification"]>, string][] = [["needs_review", "Needs review"], ["answer_missing", "Answer missing"], ["unresolved", "Unresolved"], ["solution_missing", "Solution missing"], ["ai", "AI-drafted (unverified)"]];

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ tab?: string; subject?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const tab = (TABS.find(([k]) => k === sp.tab)?.[0] ?? "needs_review") as QFilter["verification"];
  const counts = await Promise.all(TABS.map(async ([k]) => db.question.count({ where: await buildWhere(user.id, { verification: k, includeDuplicates: true }) })));
  const where = await buildWhere(user.id, { verification: tab, includeDuplicates: true, subject: sp.subject as QFilter["subject"] });
  const rows = await db.question.findMany({
    where, take: 60, orderBy: [{ documentId: "asc" }, { sourcePage: "asc" }],
    select: { id: true, code: true, text: true, reviewNote: true, answerNote: true, sourcePage: true, answerStatus: true, textStatus: true, optionsStatus: true, subject: { select: { code: true } } },
  });
  return (
    <div className="space-y-5">
      <PageHeader kicker="Data quality" title="Verification queue" subtitle="Nothing here is guessed. Open an item, compare with the original page image, correct it, and mark it verified." />
      <div className="flex flex-wrap gap-2">{TABS.map(([k, l], i) => <Link key={k} href={`/review?tab=${k}`} className={`chip ${tab === k ? "chip-violet" : ""}`}>{l} · {fmt(counts[i])}</Link>)}</div>
      {rows.length === 0 ? <Empty title="Queue empty" /> : (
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
      {counts[TABS.findIndex(([k]) => k === tab)] > 60 && <Link href={`/practice?verification=${tab}&dupes=1#questions`} className="text-sm text-violet">See all in the question bank →</Link>}
    </div>
  );
}

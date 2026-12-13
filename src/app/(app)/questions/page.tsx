import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import Link from "next/link";
import { FilterFields } from "@/components/filter-fields";
import { ColorChip, Empty, PageHeader, SubjectDot, VChip, fmt } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { buildWhere, parseFilter } from "@/lib/questions";
import { plain } from "@/lib/plain";

export const metadata = { title: "Question bank" };
const PER = 40;

export default async function QuestionsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? 1) || 1);
  const where = await buildWhere(user.id, parseFilter(sp));
  const [total, rows] = await Promise.all([
    db.question.count({ where }),
    db.question.findMany({
      where, skip: (page - 1) * PER, take: PER,
      orderBy: [{ subject: { order: "asc" } }, { chapter: { order: "asc" } }, { sourceSection: "asc" }, { bookNumber: "asc" }],
      select: {
        id: true, code: true, text: true, examRaw: true, sourcePage: true, answerStatus: true, solutionStatus: true, textStatus: true,
        subject: { select: { code: true } }, chapter: { select: { name: true } },
        states: { where: { userId: user.id }, select: { color: true, attempts: true, bookmarked: true } },
      },
    }),
  ]);
  const qs = new URLSearchParams(Object.entries(sp).filter(([k, v]) => v && k !== "page") as [string, string][]);
  const pageHref = (p: number) => `/questions?${new URLSearchParams([...qs.entries(), ["page", String(p)]])}`;
  const pages = Math.ceil(total / PER);
  return (
    <div className="space-y-5">
      <PageHeader kicker="Question bank" title={`${fmt(total)} questions`} subtitle="Original questions exactly as extracted, with per-facet verification status and source page."
        actions={total > 0 ? <Link prefetch={false} href={`/practice/start?mode=custom&limit=50&${qs}`} className="btn btn-primary"><Play className="h-4 w-4" /> Practise these</Link> : null} />
      <form className="card space-y-3 p-4" method="get">
        <FilterFields sp={sp} compact />
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" name="dupes" value="1" defaultChecked={sp.dupes === "1"} /> Include duplicates</label>
          <button className="btn btn-violet btn-sm ml-auto">Apply filters</button>
          <Link href="/questions" className="btn btn-ghost btn-sm">Reset</Link>
        </div>
      </form>
      {rows.length === 0 ? <Empty title="No questions match">Try removing a filter. Scanned books need OCR before their questions appear here — see Library.</Empty> : (
        <ul className="card divide-y divide-line">
          {rows.map((q) => {
            const st = q.states[0];
            return (
              <li key={q.id}>
                <Link href={`/questions/${q.id}`} className="flex gap-3 p-3 hover:bg-panel-2">
                  <SubjectDot code={q.subject.code} className="mt-1.5" />
                  <div className="min-w-0 flex-1">
                    <div className="line-clamp-2 text-sm">{plain(q.text)}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                      <span className="font-mono">{q.code}</span><span>· {q.chapter?.name}</span>
                      {q.sourcePage && <span>· p.{q.sourcePage}</span>}
                      {q.examRaw && <span className="truncate">· {q.examRaw}</span>}
                    </div>
                  </div>
                  <div className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
                    <div className="flex gap-1"><VChip label="Ans" status={q.answerStatus} /><VChip label="Sol" status={q.solutionStatus} /></div>
                    <div className="flex items-center gap-1">{st?.bookmarked && <span className="chip chip-violet">★</span>}{st && st.attempts > 0 && <ColorChip color={st.color} />}</div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          {page > 1 && <Link className="btn btn-ghost btn-sm" href={pageHref(page - 1)}><ChevronLeft className="h-4 w-4" /> Prev</Link>}
          <span className="text-muted">Page {page} of {pages}</span>
          {page < pages && <Link className="btn btn-ghost btn-sm" href={pageHref(page + 1)}>Next <ChevronRight className="h-4 w-4" /></Link>}
        </div>
      )}
    </div>
  );
}

import { Prisma } from "@prisma/client";
import { CalendarPlus, ChevronLeft, ChevronRight, FolderPlus, Play, Timer } from "lucide-react";
import Link from "next/link";
import { bankMock, bankToCollection, bankToRevision } from "@/app/actions/bank";
import { FilterFields, SORT_OPTIONS } from "@/components/filter-fields";
import { MatchCount } from "@/components/multi-select";
import { Card, ColorChip, Empty, HowTo, PageHeader, SubjectDot, VChip, fmt } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { buildWhere, filterQuery, parseFilter } from "@/lib/questions";
import { plain } from "@/lib/plain";

export const metadata = { title: "Question bank" };
const PER = 40;

export default async function QuestionsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const one = (k: string) => ([] as string[]).concat(sp[k] ?? [])[0];
  const page = Math.max(1, Number(one("page") ?? 1) || 1);
  const where = await buildWhere(user.id, parseFilter(sp));
  const sort = one("sort") ?? "sequential";
  const orderBy: Prisma.QuestionOrderByWithRelationInput[] = sort === "newest"
    ? [{ examDate: { sort: "desc", nulls: "last" } }, { examYear: { sort: "desc", nulls: "last" } }, { code: "asc" }]
    : [{ subject: { order: "asc" } }, { chapter: { order: "asc" } }, { sourceSection: "asc" }, { bookNumber: "asc" }];
  const [total, rows, collections] = await Promise.all([
    db.question.count({ where }),
    db.question.findMany({
      where, skip: (page - 1) * PER, take: PER, orderBy,
      select: {
        id: true, code: true, text: true, examRaw: true, sourcePage: true, answerStatus: true, solutionStatus: true, textStatus: true,
        subject: { select: { code: true } }, chapter: { select: { name: true } },
        examYear: true, examTier: true,
        states: { where: { userId: user.id }, select: { color: true, attempts: true, bookmarked: true } },
      },
    }),
    db.collection.findMany({ where: { userId: user.id }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const qs = filterQuery(sp, ["page", "error", "sort", "limit"]);
  const pageHref = (p: number) => `/questions?${new URLSearchParams([...qs.entries(), ["sort", sort], ["page", String(p)]])}`;
  const pages = Math.ceil(total / PER);
  return (
    <div className="space-y-5">
      <PageHeader kicker="Question bank" title={`${fmt(total)} questions`} subtitle="Original questions exactly as extracted, with per-facet verification status and source page." />
      <HowTo items={[
        "Filter by several subjects, chapters, patterns, years (or a year range) and Tier-I / Tier-II at once.",
        "\"Launch from this filter\" starts a practice set (choose count, order and batch) or a timed mock, using only answerable questions that match.",
        "Batches: a big filter is served in chunks of the size you choose, with \"Next batch\" continuing where you stopped.",
        "Add everything that matches to a collection, or to today's revision queue.",
      ]} />
      {one("error") && <div className="card border-bad/40 p-3 text-sm text-bad">{one("error")}</div>}
      <form className="card space-y-3 p-4" method="get">
        <FilterFields sp={sp} compact />
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" name="dupes" value="1" defaultChecked={one("dupes") === "1"} /> Include duplicates</label>
          <select name="sort" defaultValue={sort} className="input !w-auto !py-1.5" aria-label="List order"><option value="sequential">Book / paper order</option><option value="newest">Newest exams first</option></select>
          <span className="ml-auto"><MatchCount extra="&all=1" /></span>
          <button className="btn btn-violet btn-sm">Apply filters</button>
          <Link href="/questions" className="btn btn-ghost btn-sm">Reset</Link>
        </div>
      </form>
      {total > 0 && (
        <Card title="Launch from this filter">
          <div className="grid gap-4 lg:grid-cols-3">
            <form action="/practice/start" method="get" className="space-y-2">
              {[...qs.entries()].map(([k, v], i) => <input key={i} type="hidden" name={k} value={v} />)}
              <input type="hidden" name="mode" value="custom" /><input type="hidden" name="back" value="/questions" />
              <div className="text-sm font-medium">Practice set</div>
              <div className="flex flex-wrap gap-2">
                <select name="limit" defaultValue="25" className="input !w-auto !py-1.5" aria-label="Questions per batch">{[10, 20, 25, 50, 100, 200].map((n) => <option key={n} value={n}>{n} per batch</option>)}</select>
                <select name="sort" defaultValue="sequential" className="input !w-auto !py-1.5" aria-label="Order">{SORT_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              </div>
              <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="hardcap" value="1" /> Hard cap at target time</label>
              <button className="btn btn-primary btn-sm"><Play size={14} /> Start practice</button>
            </form>
            <form action={bankMock} className="space-y-2">
              <input type="hidden" name="query" value={qs.toString()} />
              <div className="text-sm font-medium">Timed custom mock</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <label>Questions<input type="number" name="count" defaultValue={25} min={5} max={200} className="input !py-1" /></label>
                <label>Minutes<input type="number" name="minutes" defaultValue={20} min={1} max={300} className="input !py-1" /></label>
                <label>+ per correct<input type="number" step="0.25" name="marks" defaultValue={2} className="input !py-1" /></label>
                <label>− per wrong<input type="number" step="0.25" name="negative" defaultValue={0.5} className="input !py-1" /></label>
              </div>
              <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="noPause" /> No pause</label>
              <button className="btn btn-violet btn-sm"><Timer size={14} /> Start timed mock</button>
            </form>
            <div className="space-y-3">
              <form action={bankToCollection} className="space-y-2">
                <input type="hidden" name="query" value={qs.toString()} />
                <div className="text-sm font-medium">Add all {Math.min(total, 500)} to a collection</div>
                <div className="flex gap-2">
                  <select name="collection" className="input !py-1.5 text-sm"><option value="">Choose…</option>{collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
                  <input name="newName" placeholder="or new name" className="input !py-1.5 text-sm" />
                </div>
                <button className="btn btn-ghost btn-sm"><FolderPlus size={14} /> Add</button>
              </form>
              <form action={bankToRevision}><input type="hidden" name="query" value={qs.toString()} /><button className="btn btn-ghost btn-sm"><CalendarPlus size={14} /> Add all {Math.min(total, 500)} to today&apos;s revision</button></form>
            </div>
          </div>
        </Card>
      )}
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
                      {q.examTier && <span className="chip !py-0">Tier-{q.examTier === 2 ? "II" : "I"}</span>}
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

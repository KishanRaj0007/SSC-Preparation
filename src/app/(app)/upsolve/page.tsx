import { Brain, ChevronLeft, ChevronRight, List, ListChecks, Play, Undo2, X } from "lucide-react";
import Link from "next/link";
import { setUpsolve } from "@/app/actions/upsolve";
import { FilterFields, SORT_OPTIONS } from "@/components/filter-fields";
import { MatchCount } from "@/components/multi-select";
import { CountInput } from "@/components/set-size";
import { TextFilter } from "@/components/text-filter";
import { Card, ColorChip, Empty, HowTo, PageHeader, Stat, SUBJECT_SHORT, SubjectDot, fmt } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { plain } from "@/lib/plain";
import { buildWhere, filterQuery, LEAST_REVISED, parseFilter } from "@/lib/questions";
import { isTextUnverified, TEXT_UNVERIFIED } from "@/lib/text-status";

export const metadata = { title: "Up-solve Problems" };
const PER = 40;
/** Parameters that control this page or a launch, not the filter itself. */
const NOT_FILTER = ["page", "empty", "removed", "limit", "tab", "mode", "hardcap", "silent", "back", "upsolve"];
const times = (n: number) => (n === 0 ? "not revised yet" : `revised ${fmt(n)}×`);

/** The problems the user marked by hand, to practise again. Revised = every solve after the first, in any tab. */
export default async function UpsolvePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const one = (k: string) => ([] as string[]).concat(sp[k] ?? [])[0];
  const page = Math.max(1, Number(one("page") ?? 1) || 1);
  const skip = settingsOf(user).skipUnverified;
  const mine = { userId: user.id, inBank: true };
  const where = { ...mine, question: await buildWhere(user.id, { ...parseFilter(sp), upsolve: true, skipUnverified: skip }) };

  const [bySubject, unverified, total, rows, removed] = await Promise.all([
    db.$queryRaw<{ code: string; n: bigint; fresh: bigint; revs: bigint }[]>`
      SELECT s.code::text code, count(*) n, count(*) FILTER (WHERE qs.attempts <= 1) fresh, sum(GREATEST(qs.attempts - 1, 0)) revs
      FROM "QuestionState" qs JOIN "Question" q ON q.id=qs."questionId" JOIN "Subject" s ON s.id=q."subjectId"
      WHERE qs."userId"=${user.id} AND qs."inBank" GROUP BY s.code, s."order" ORDER BY s."order"`,
    db.questionState.count({ where: { ...mine, question: TEXT_UNVERIFIED } }),
    db.questionState.count({ where }),
    db.questionState.findMany({
      where, orderBy: [...LEAST_REVISED, { questionId: "asc" }], skip: (page - 1) * PER, take: PER,
      select: {
        attempts: true, correct: true, lastCorrect: true, lastAttemptAt: true, color: true,
        question: { select: { id: true, code: true, text: true, examRaw: true, examTier: true, textStatus: true, optionsStatus: true, subject: { select: { code: true } }, chapter: { select: { name: true } } } },
      },
    }),
    one("removed") ? db.questionState.findFirst({ where: { userId: user.id, inBank: false, questionId: one("removed") }, select: { questionId: true, question: { select: { code: true } } } }) : null,
  ]);
  const sum = (k: "n" | "fresh" | "revs") => bySubject.reduce((a, r) => a + Number(r[k]), 0);
  const all = sum("n"), fresh = sum("fresh"), revs = sum("revs");
  const qs = filterQuery(sp, NOT_FILTER);
  const filtered = [...qs.keys()].some((k) => k !== "sort");
  const pages = Math.ceil(total / PER);
  const pageHref = (p: number) => `/upsolve?${new URLSearchParams([...qs.entries(), ["page", String(p)]])}#list`;
  const back = new URLSearchParams([...qs.entries(), ...(page > 1 ? [["page", String(page)]] : [])]).toString();

  return (
    <div className="space-y-6">
      <PageHeader kicker="Up-solve" title="Up-solve Problems" subtitle="The problems you marked yourself, to solve again until they are easy." />
      <HowTo items={[
        <>After you answer a question on the practice screen, press <b>Add to Up-solve</b>. Press it again to undo.</>,
        <>A set starts with the problems you have <b>revised the fewest times</b>. Among equals, the one you have not seen for longest comes first.</>,
        <><b>Revised</b> counts every time you solved the problem again after the first time, in any tab.</>,
        <>This list is separate from the revision schedule: adding or removing a problem never changes when it is due in Revision.</>,
      ]} />
      {one("empty") && <div className="card border-warn/40 p-4 text-sm">No Up-solve problems match that filter.</div>}

      {all === 0 && !removed ? (
        <Empty title="No Up-solve problems yet" action={<Link href="/practice" className="btn btn-primary btn-sm">Go to Practice</Link>}>Answer a question, then press “Add to Up-solve” below the solution.</Empty>
      ) : (<>
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Problems" value={fmt(all)} sub="marked by you" />
          <Stat label="Not revised yet" value={fmt(fresh)} sub="solved only once so far" />
          <Stat label="Total revisions" value={fmt(revs)} sub={all ? `${(revs / all).toFixed(1)} per problem on average` : undefined} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
          {bySubject.map((r) => (
            <Link key={r.code} href={`/upsolve?subject=${r.code}#list`} className="card p-4 hover:bg-panel-2" title={`Show ${SUBJECT_SHORT[r.code]} only`}>
              <div className="flex items-center gap-2 font-medium"><SubjectDot code={r.code} /> {SUBJECT_SHORT[r.code]}<span className="ml-auto text-2xl font-semibold">{fmt(Number(r.n))}</span></div>
              <div className="mt-1 text-xs text-muted">{fmt(Number(r.fresh))} not revised · {fmt(Number(r.revs))} revisions</div>
            </Link>
          ))}
        </div>

        <TextFilter n={unverified} where="in Up-solve" />

        <Card title={<span className="flex items-center gap-2"><Brain className="h-4 w-4" /> Filter, then practise or browse</span>}
          action={filtered ? <Link href="/upsolve" className="btn btn-ghost btn-sm">Reset filters</Link> : undefined}>
          {/* the key makes the fields follow a filter applied by a link (subject cards, Reset) */}
          <form key={qs.toString()} action="/practice/start" method="get" className="space-y-4">
            <input type="hidden" name="mode" value="upsolve" />
            <input type="hidden" name="upsolve" value="1" />
            <input type="hidden" name="back" value="/upsolve" />
            <FilterFields sp={sp} />
            <div className="flex flex-wrap items-center gap-3">
              <select name="sort" defaultValue={one("sort") ?? "least"} className="input !w-auto !py-2" aria-label="Order">
                {[["least", "Least revised first"], ...SORT_OPTIONS].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
              <label className="flex items-center gap-2 text-sm">Questions <CountInput tab="upsolve" value={one("limit") ?? (one("tab") ? "" : undefined)} className="input !w-24 !py-2" /></label>
              <label className="flex items-center gap-2 text-sm" title="0 = only problems you have not revised yet. Empty = any.">Revised at most <input type="number" name="maxrev" min={0} step={1} inputMode="numeric" placeholder="Any" defaultValue={one("maxrev") ?? ""} className="input !w-20 !py-2" /> times</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="hardcap" value="1" defaultChecked={one("hardcap") === "1"} /> Hard cap at target time</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="silent" value="1" defaultChecked={one("silent") === "1"} /> Silent timer</label>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <MatchCount key={String(skip)} />
              <span className="ml-auto flex flex-wrap gap-2">
                <button formAction="/upsolve#list" className="btn"><List className="h-4 w-4" /> Show problems</button>
                <button className="btn btn-primary"><Brain className="h-4 w-4" /> Start practice</button>
              </span>
            </div>
          </form>
        </Card>

        <section id="list" className="scroll-mt-20 space-y-4">
          <div className="flex flex-wrap items-baseline gap-2">
            <h2 className="text-lg font-semibold">{filtered ? "Matching problems" : "All problems"}</h2>
            <span className="text-sm text-muted">{fmt(total)}{pages > 1 ? ` · page ${page} of ${pages}` : ""} · least revised first</span>
          </div>
          {removed && (
            <form action={setUpsolve} className="card flex flex-wrap items-center gap-3 p-3 text-sm">
              <input type="hidden" name="id" value={removed.questionId} /><input type="hidden" name="on" value="1" /><input type="hidden" name="query" value={back} />
              <span>Removed <span className="font-mono">{removed.question.code}</span> from Up-solve.</span>
              <button className="btn btn-sm"><Undo2 size={14} /> Undo</button>
            </form>
          )}
          {rows.length === 0 ? <Empty title="No problems match">Try removing a filter.</Empty> : (
            <ul className="card divide-y divide-line">
              {rows.map(({ question: q, ...st }) => (
                <li key={q.id} className="flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap">
                  <Link href={`/questions/${q.id}`} className="flex min-w-0 basis-full gap-3 hover:text-violet sm:flex-1 sm:basis-0">
                    <SubjectDot code={q.subject.code} className="mt-1.5" />
                    <div className="min-w-0 flex-1">
                      <div className="line-clamp-2 text-sm">{plain(q.text)}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                        <span className="font-mono">{q.code}</span><span>· {q.chapter?.name}</span>
                        {q.examTier && <span className="chip !py-0">Tier-{q.examTier === 2 ? "II" : "I"}</span>}
                        {q.examRaw && <span className="truncate">· {q.examRaw}</span>}
                        {isTextUnverified(q) && <span className="chip chip-yellow !py-0">text unverified</span>}
                      </div>
                    </div>
                  </Link>
                  <div className="text-xs sm:text-right">
                    <div className="font-semibold"><ListChecks size={12} className="mr-1 inline text-violet" />{times(Math.max(0, st.attempts - 1))}</div>
                    <div className="text-muted">{st.correct}/{st.attempts} right{st.lastAttemptAt ? ` · last ${st.lastAttemptAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" })}` : ""}{st.lastCorrect === false ? " (wrong)" : ""}</div>
                  </div>
                  <div className="ml-auto flex items-center gap-1.5">
                    {st.attempts > 0 && <ColorChip color={st.color} />}
                    <Link href={`/practice/start?mode=single&q=${q.id}`} prefetch={false} className="btn btn-ghost btn-sm" title="Solve this one now"><Play size={14} /> Solve</Link>
                    <form action={setUpsolve}><input type="hidden" name="id" value={q.id} /><input type="hidden" name="query" value={back} />
                      <button className="btn btn-ghost btn-sm" title="Remove from Up-solve (you can undo)" aria-label="Remove from Up-solve"><X size={14} /></button></form>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {pages > 1 && (
            <div className="flex items-center justify-center gap-3 text-sm">
              {page > 1 && <Link className="btn btn-ghost btn-sm" href={pageHref(page - 1)}><ChevronLeft className="h-4 w-4" /> Prev</Link>}
              <span className="text-muted">Page {page} of {pages}</span>
              {page < pages && <Link className="btn btn-ghost btn-sm" href={pageHref(page + 1)}>Next <ChevronRight className="h-4 w-4" /></Link>}
            </div>
          )}
        </section>
      </>)}
    </div>
  );
}

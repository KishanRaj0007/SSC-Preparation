import { Prisma } from "@prisma/client";
import { Brain, CalendarPlus, ChevronLeft, ChevronRight, Dices, FolderPlus, Gauge, List, RotateCcw, Target, Timer, Trash2, Zap } from "lucide-react";
import Link from "next/link";
import { bankMock, bankToCollection, bankToRevision } from "@/app/actions/bank";
import { clearPracticeSessions, deletePracticeSession } from "@/app/actions/practice";
import { FilterFields, SORT_OPTIONS } from "@/components/filter-fields";
import { MatchCount } from "@/components/multi-select";
import { CountInput } from "@/components/set-size";
import { TextFilter } from "@/components/text-filter";
import { Card, ColorChip, Empty, HowTo, PageHeader, SubjectDot, VChip, fmt } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";
import { BOOKMARK_TAGS } from "@/lib/constants";
import { db } from "@/lib/db";
import { sessionCounts } from "@/lib/practice-progress";
import { buildWhere, endOfToday, filterQuery, parseFilter } from "@/lib/questions";
import { plain } from "@/lib/plain";
import { isTextUnverified, textOk } from "@/lib/text-status";

export const metadata = { title: "Practice" };
const PER = 40;

const EMPTY: Record<string, string> = {
  revision: "Nothing is due for revision right now.",
  speed: "No questions are flagged for speed yet. They get flagged when you answer correctly but too slowly, or mark \"Solved via long method\".",
  weak: "No red or yellow questions yet. Attempt some questions first.",
  errors: "No open mistakes match.",
  mixed: "No questions match these filters.",
  custom: "No answerable questions match these filters.",
  chapter: "This chapter has no questions in the bank yet.",
  pattern: "No questions are linked to this pattern yet.",
};

/** Parameters that control this page or a launch, not the question filter itself. */
const NOT_FILTER = ["page", "error", "empty", "sort", "limit", "tab", "mode", "hardcap", "silent", "back"];

export default async function PracticePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const one = (k: string) => ([] as string[]).concat(sp[k] ?? [])[0];
  const page = Math.max(1, Number(one("page") ?? 1) || 1);
  const sort = one("sort") ?? "sequential";
  const skip = settingsOf(user).skipUnverified;
  const where = await buildWhere(user.id, { ...parseFilter(sp), skipUnverified: skip });
  const orderBy: Prisma.QuestionOrderByWithRelationInput[] = sort === "newest"
    ? [{ examDate: { sort: "desc", nulls: "last" } }, { examYear: { sort: "desc", nulls: "last" } }, { code: "asc" }]
    : [{ subject: { order: "asc" } }, { chapter: { order: "asc" } }, { sourceSection: "asc" }, { bookNumber: "asc" }];

  const [due, weak, slow, recent, bm, total, rows, collections] = await Promise.all([
    db.questionState.count({ where: { userId: user.id, suspended: false, retiredAt: null, dueAt: { lte: endOfToday() }, question: textOk(skip) } }),
    db.questionState.count({ where: { userId: user.id, color: { in: ["red", "yellow"] }, question: textOk(skip) } }),
    db.questionState.count({ where: { userId: user.id, needsSpeed: true, lastCorrect: true, question: textOk(skip) } }),
    db.practiceSession.findMany({ where: { userId: user.id }, orderBy: { startedAt: "desc" }, take: 12 }),
    db.$queryRaw<{ tag: string; n: bigint }[]>`SELECT unnest("bookmarkTags") tag, count(*) n FROM "QuestionState" WHERE "userId"=${user.id} AND bookmarked GROUP BY 1`,
    db.question.count({ where }),
    db.question.findMany({
      where, skip: (page - 1) * PER, take: PER, orderBy,
      select: {
        id: true, code: true, text: true, examRaw: true, sourcePage: true, answerStatus: true, solutionStatus: true, textStatus: true, optionsStatus: true,
        subject: { select: { code: true } }, chapter: { select: { name: true } }, examTier: true,
        states: { where: { userId: user.id }, select: { color: true, attempts: true, bookmarked: true } },
      },
    }),
    db.collection.findMany({ where: { userId: user.id }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  const progress = await sessionCounts(user.id, recent, skip);

  const qs = filterQuery(sp, NOT_FILTER); // the applied question filter only
  const filtered = [...qs.keys()].length > 0;
  const pageHref = (p: number) => `/practice?${new URLSearchParams([...qs.entries(), ["sort", sort], ["page", String(p)]])}#questions`;
  const pages = Math.ceil(total / PER);
  const quick = [
    { q: { mode: "revision" }, tab: "revision", def: null, icon: RotateCcw, title: "Revision queue", sub: `${fmt(due)} due today`, tone: "text-crimson" },
    { q: { mode: "weak" }, tab: "weak", def: 30, icon: Target, title: "Weak questions", sub: `${fmt(weak)} red / yellow`, tone: "text-warn" },
    { q: { mode: "speed" }, tab: "speed", def: 20, icon: Zap, title: "Speed drill", sub: `${fmt(slow)} slow or long-method`, tone: "text-violet" },
    { q: { mode: "mixed", status: "unattempted" }, tab: "mixed", def: 25, icon: Dices, title: "Fresh mixed set", sub: "unattempted, random", tone: "text-ok" },
  ];
  const empty = one("empty");

  return (
    <div className="space-y-6">
      <PageHeader kicker="Practice" title="Practise with intent" subtitle={`Question bank and practice in one place: ${fmt(total)} question${total === 1 ? "" : "s"} ${filtered ? "match your filter" : "in the bank"}. Every attempt is saved and feeds revision and the Error Notebook.`} />
      <HowTo items={[
        "One filter for everything: tick several subjects, chapters, patterns, years (or a year range), tiers, statuses or bookmark reasons. The green chip shows how many answerable questions match before you start.",
        "Start practice launches a set straight from the filter. Show questions lists every matching question below (also unverified ones), with its code, source and verification status. Click one to open it.",
        "Below the list you can also start a timed mock, add all matches to a collection, or push them into today's revision: these use the filter you last applied with Show questions.",
        "Only answerable questions are served in practice (unresolved text or no answer key are left out) unless you pick that verification filter.",
        "Hide unverified questions is one switch for every tab and for the practice screen. On: questions whose text or options still need checking (yellow chip) are left out of practice, revision, mocks and counts. To see only those, choose Text unverified in the verification filter.",
        "Questions: type any number, or leave the box empty for all that match. Each tab remembers the number you last used.",
        "Order: sequential follows book/paper order, newest puts recent exams first, slowest/most-missed use your own history. Large sets come in batches; \"Next batch\" continues where you stopped.",
        "Hard cap: the question locks at your target time (Tier-I or Tier-II pace, from Settings) and whatever you selected is submitted. Silent timer hides the clock.",
        "After a miss, \"Test me on 2 similar\" adds two unseen PYQs of the same pattern straight after it.",
      ]} />
      {empty && <div className="card border-warn/40 p-4 text-sm">{EMPTY[empty] ?? "Nothing to practise for that selection."}</div>}
      {one("error") && <div className="card border-bad/40 p-3 text-sm text-bad">{one("error")}</div>}

      <TextFilter />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {quick.map((q) => (
          <form key={q.title} action="/practice/start" className="card flex flex-col justify-between gap-3 p-4">
            {Object.entries(q.q).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
            <div className="flex items-center gap-3"><q.icon className={`h-6 w-6 shrink-0 ${q.tone}`} />
              <div><div className="font-medium">{q.title}</div><div className="text-xs text-muted">{q.sub}</div></div></div>
            <div className="flex items-center gap-2"><CountInput tab={q.tab} def={q.def} className="input !w-0 min-w-0 flex-1 !py-1 text-sm" label={`How many: ${q.title}`} /><button className="btn btn-primary btn-sm">Start</button></div>
          </form>
        ))}
      </div>

      <Card title={<span className="flex items-center gap-2"><Brain className="h-4 w-4" /> Filter questions, then practise or browse</span>}
        action={filtered ? <Link href="/practice" className="btn btn-ghost btn-sm">Reset filters</Link> : undefined}>
        <form action="/practice/start" method="get" className="space-y-4">
          <input type="hidden" name="mode" value="custom" />
          <FilterFields sp={sp} />
          <div className="flex flex-wrap items-center gap-3">
            <select name="sort" defaultValue={sort} className="input !w-auto !py-2" aria-label="Order">
              {SORT_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <label className="flex items-center gap-2 text-sm">Questions <CountInput tab="practice" def={25} value={one("limit") ?? (one("tab") ? "" : undefined)} className="input !w-24 !py-2" /></label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="hardcap" value="1" defaultChecked={one("hardcap") === "1"} /> Hard cap at target time</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="silent" value="1" defaultChecked={one("silent") === "1"} /> Silent timer</label>
            <label className="flex items-center gap-2 text-sm" title="Questions marked as repeats of another PYQ"><input type="checkbox" name="dupes" value="1" defaultChecked={one("dupes") === "1"} /> Include duplicates</label>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <MatchCount key={String(skip)} />
            <span className="ml-auto flex flex-wrap gap-2">
              <button formAction="/practice#questions" className="btn"><List className="h-4 w-4" /> Show questions</button>
              <button className="btn btn-primary"><Brain className="h-4 w-4" /> Start practice</button>
            </span>
          </div>
        </form>
      </Card>

      <Card title="Practise bookmarks by reason">
        <form action="/practice/start" className="flex flex-wrap items-center gap-2">
          <button disabled hidden aria-hidden="true" />
          <input type="hidden" name="mode" value="custom" />
          <label className="mr-1 flex items-center gap-2 text-sm">Questions <CountInput tab="bookmarks" /></label>
          <button name="btag" value="any" className="chip chip-violet">All bookmarks</button>
          {BOOKMARK_TAGS.map((t) => {
            const n = Number(bm.find((b) => b.tag === t)?.n ?? 0);
            return <button key={t} name="btag" value={t} disabled={!n} className={`chip ${n ? "" : "opacity-50"}`}>{t} · {n}</button>;
          })}
        </form>
      </Card>

      {recent.length > 0 && (
        <Card title={<span className="flex items-center gap-2"><Gauge className="h-4 w-4" /> Recent sessions</span>}
          action={<form action={clearPracticeSessions}><input type="hidden" name="scope" value="done" /><button className="btn btn-ghost btn-sm text-xs">Clear finished</button></form>}>
          <ul className="divide-y divide-line">
            {recent.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <div className="min-w-0"><div className="truncate">{s.title}</div>
                  <div className="text-xs text-muted">{progress.get(s.id)?.answered ?? 0} of {s.questionIds.length} answered · {s.startedAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</div></div>
                <div className="flex items-center gap-2">
                  <Link href={`/practice/${s.id}`} className="btn btn-ghost btn-sm">{progress.get(s.id)?.left ? "Resume" : "Review"}</Link>
                  <form action={deletePracticeSession}><input type="hidden" name="id" value={s.id} /><button className="text-faint hover:text-bad" title="Delete this session (your answers stay in history)"><Trash2 size={14} /></button></form>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <section id="questions" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-baseline gap-2">
          <h2 className="text-lg font-semibold">{filtered ? "Matching questions" : "All questions"}</h2>
          <span className="text-sm text-muted">{fmt(total)}{pages > 1 ? ` · page ${page} of ${pages}` : ""}{sort !== "newest" && sort !== "sequential" ? " · listed in book order (your order applies to practice)" : ""}</span>
        </div>

        {total > 0 && (
          <Card title="More from this filter">
            <div className="grid gap-4 lg:grid-cols-2">
              <form action={bankMock} className="space-y-2">
                <input type="hidden" name="query" value={qs.toString()} />
                <div className="text-sm font-medium">Timed custom mock</div>
                <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                  <label>Questions<input type="number" name="count" defaultValue={25} min={1} max={200} className="input !py-1" /></label>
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
                  <div className="text-sm font-medium">Add all {fmt(Math.min(total, 500))} to a collection</div>
                  <div className="flex gap-2">
                    <select name="collection" className="input !py-1.5 text-sm"><option value="">Choose…</option>{collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
                    <input name="newName" placeholder="or new name" className="input !py-1.5 text-sm" />
                  </div>
                  <button className="btn btn-ghost btn-sm"><FolderPlus size={14} /> Add</button>
                </form>
                <form action={bankToRevision}><input type="hidden" name="query" value={qs.toString()} /><button className="btn btn-ghost btn-sm"><CalendarPlus size={14} /> Add all {fmt(Math.min(total, 500))} to today&apos;s revision</button></form>
              </div>
            </div>
          </Card>
        )}

        {rows.length === 0 ? <Empty title="No questions match">Try removing a filter. Scanned books need OCR before their questions appear here (see PDF Library).</Empty> : (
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
                      <div className="flex gap-1">{isTextUnverified(q) && <span className="chip chip-yellow">text unverified</span>}<VChip label="Ans" status={q.answerStatus} /><VChip label="Sol" status={q.solutionStatus} /></div>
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
      </section>
    </div>
  );
}

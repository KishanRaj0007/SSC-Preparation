import { Brain, ChevronLeft, ChevronRight, List, Play } from "lucide-react";
import Link from "next/link";
import { FilterFields, SORT_OPTIONS } from "@/components/filter-fields";
import { MatchCount } from "@/components/multi-select";
import { CountInput } from "@/components/set-size";
import { TextFilter } from "@/components/text-filter";
import { Bar, Card, Empty, HowTo, PageHeader, Stat, SUBJECT_SHORT, SubjectDot, fmt } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { GOAL_FROM } from "@/lib/goal";
import { bonusByChapter } from "@/lib/goal-data";
import { plain } from "@/lib/plain";
import { buildWhere, filterQuery, parseFilter, usableWhere } from "@/lib/questions";
import { isTextUnverified } from "@/lib/text-status";

export const metadata = { title: "Bonus Problems" };
const PER = 40;
/** Parameters that control this page or a launch, not the filter itself. */
const NOT_FILTER = ["page", "empty", "limit", "tab", "mode", "hardcap", "silent", "back", "bonus"];
const ORDER = ["GA", "ENGLISH", "MATH", "REASONING"];

/** The questions older than the Goal Tracker's years, to solve when there is extra time. */
export default async function BonusPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const one = (k: string) => ([] as string[]).concat(sp[k] ?? [])[0];
  const page = Math.max(1, Number(one("page") ?? 1) || 1);
  const skip = settingsOf(user).skipUnverified;
  const filter = { ...parseFilter(sp), bonus: true };
  const where = { AND: [await buildWhere(user.id, { ...filter, skipUnverified: skip }), usableWhere(false)] };
  const [chapters, count, shown] = await Promise.all([bonusByChapter(user.id, skip), db.question.count({ where }), db.question.findMany({
    where, skip: (page - 1) * PER, take: PER, orderBy: [{ examDate: { sort: "desc", nulls: "last" } }, { examYear: { sort: "desc", nulls: "last" } }, { code: "asc" }],
    select: { id: true, code: true, text: true, examRaw: true, examTier: true, textStatus: true, optionsStatus: true, subject: { select: { code: true } }, chapter: { select: { name: true } } },
  })]);

  const sum = (k: "total" | "left" | "near" | "bad", s?: string) => chapters.reduce((a, c) => a + (!s || c.s === s ? c[k] : 0), 0);
  const total = sum("total"), left = sum("left");
  const subjects = ORDER.map((code) => {
    return { code, n: sum("total", code), left: sum("left", code), near: sum("near", code), per: chapters.filter((c) => c.s === code && c.total) };
  }).filter((s) => s.n);
  const qs = filterQuery(sp, NOT_FILTER);
  const filtered = [...qs.keys()].some((k) => k !== "sort");
  const pages = Math.ceil(count / PER);
  const pageHref = (p: number) => `/bonus?${new URLSearchParams([...qs.entries(), ["page", String(p)]])}#list`;

  return (
    <div className="space-y-6">
      <PageHeader kicker="Extra practice" title="Bonus Problems" subtitle={`Problems from before ${GOAL_FROM}. They are not in your Goal Tracker: solve them when you have extra time.`} />
      <HowTo items={[
        <>Your Goal Tracker holds every CGL problem from {GOAL_FROM} on. Here are the ones from 2016 and 2017, and for GS also older ones and those without a year.</>,
        <>They never count in the Goal Tracker, its percentages or your needed / day.</>,
        <>Your revision still includes the ones you solve here.</>,
      ]} />
      {one("empty") && <div className="card border-warn/40 p-4 text-sm">No bonus problems match that filter.</div>}

      <div className="grid gap-3 sm:grid-cols-2">
        <Stat label="Bonus problems left" value={fmt(left)} sub="not tried yet" />
        <Stat label="Already done" value={fmt(total - left)} sub={`of ${fmt(total)}`} />
      </div>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {subjects.map((s) => (
          <div key={s.code} className="card p-4">
            <div className="flex items-center gap-2 font-medium"><SubjectDot code={s.code} /> {SUBJECT_SHORT[s.code]}<span className="ml-auto text-2xl font-semibold">{fmt(s.left)}</span></div>
            <div className="mt-2"><Bar value={s.n - s.left} max={s.n} tone="green" h={7} /></div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="flex-1 text-xs text-muted">{fmt(s.n - s.left)} of {fmt(s.n)} done{s.near < s.left && ` · ${fmt(s.near)} left from 2016–17, ${fmt(s.left - s.near)} older or without a year`}</span>
              <Link href={`/bonus?subject=${s.code}#start`} className="btn btn-primary btn-sm">Choose {SUBJECT_SHORT[s.code]}</Link>
            </div>
            <details className="mt-2">
              <summary className="cursor-pointer select-none text-sm text-muted">By chapter ({s.per.length})</summary>
              <ul className="mt-2 divide-y divide-line text-sm">
                {s.per.map((c) => (
                  <li key={c.c}><Link href={`/bonus?chapter=${c.c}#start`} className="flex items-baseline gap-3 py-1.5 hover:text-violet">
                    <span className="min-w-0 flex-1">{c.name}</span><span className="tabular-nums text-muted">{c.left ? `${fmt(c.left)} left` : "all done"}</span></Link></li>
                ))}
              </ul>
            </details>
          </div>
        ))}
      </div>

      <TextFilter n={sum("bad")} where="in Bonus" />

      <section id="start" className="scroll-mt-20">
        <Card title={<span className="flex items-center gap-2"><Brain className="h-4 w-4" /> Filter, then practise or browse</span>}
          action={filtered ? <Link href="/bonus" className="btn btn-ghost btn-sm">Reset filters</Link> : undefined}>
          {/* the key makes the fields follow a filter applied by a link (subject and chapter links, Reset) */}
          <form key={qs.toString()} action="/practice/start" method="get" className="space-y-4">
            <input type="hidden" name="mode" value="bonus" />
            <input type="hidden" name="bonus" value="1" />
            <input type="hidden" name="back" value="/bonus" />
            <FilterFields sp={sp} hide={["status"]} />
            <div className="flex flex-wrap items-center gap-3">
              <select name="sort" defaultValue={one("sort") ?? "newest"} className="input !w-auto !py-2" aria-label="Order">
                {SORT_OPTIONS.filter(([v]) => v !== "slowest" && v !== "missed").map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
              <label className="flex items-center gap-2 text-sm">Questions <CountInput tab="bonus" def={20} value={one("limit") ?? (one("tab") ? "" : undefined)} className="input !w-24 !py-2" /></label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="hardcap" value="1" defaultChecked={one("hardcap") === "1"} /> Hard cap at target time</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="silent" value="1" defaultChecked={one("silent") === "1"} /> Silent timer</label>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <MatchCount key={String(skip)} />
              <span className="ml-auto flex flex-wrap gap-2">
                <button formAction="/bonus#list" className="btn"><List className="h-4 w-4" /> Show problems</button>
                <button className="btn btn-primary"><Brain className="h-4 w-4" /> Start practice</button>
              </span>
            </div>
          </form>
        </Card>
      </section>

      <section id="list" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-baseline gap-2">
          <h2 className="text-lg font-semibold">{filtered ? "Matching problems" : "All bonus problems"}</h2>
          <span className="text-sm text-muted">{fmt(count)}{pages > 1 ? ` · page ${page} of ${fmt(pages)}` : ""} · newest exams first</span>
        </div>
        {shown.length === 0 ? <Empty title={left ? "No problems match" : "No bonus problems left"}>{left ? "Try removing a filter." : "You have tried every one."}</Empty> : (
          <ul className="card divide-y divide-line">
            {shown.map((q) => (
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
                <Link href={`/practice/start?mode=single&q=${q.id}&back=/bonus`} prefetch={false} className="btn btn-ghost btn-sm ml-auto" title="Solve this one now"><Play size={14} /> Solve</Link>
              </li>
            ))}
          </ul>
        )}
        {pages > 1 && (
          <div className="flex items-center justify-center gap-3 text-sm">
            {page > 1 && <Link className="btn btn-ghost btn-sm" href={pageHref(page - 1)}><ChevronLeft className="h-4 w-4" /> Prev</Link>}
            <span className="text-muted">Page {page} of {fmt(pages)}</span>
            {page < pages && <Link className="btn btn-ghost btn-sm" href={pageHref(page + 1)}>Next <ChevronRight className="h-4 w-4" /></Link>}
          </div>
        )}
      </section>
    </div>
  );
}

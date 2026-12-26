import { Play } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { MultiSelect } from "@/components/multi-select";
import { SetSizeBar, StartButton } from "@/components/set-size";
import { TextFilter } from "@/components/text-filter";
import { Bar, Card, Empty, HowTo, PageHeader, Stat, SUBJECT_SHORT, SubjectDot, cx, pct } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";
import { BASIS_LABEL, type Basis, type CoverageRow, type CoverageStatus, DEFAULT_BASIS, LEVELS, coverageStatus, onBasis, subPatternCoverage } from "@/lib/coverage";

export const metadata = { title: "Pattern coverage" };

const CHIP: Record<CoverageStatus, [string, string]> = { green: ["Good", "chip-green"], amber: ["Thin", "chip-yellow"], red: ["Gap", "chip-red"] };
const PROGRESS: [string, string][] = [["", "Any progress"], ["new", "Not started"], ["doing", "Started, not finished"], ["left", "Something left to attempt"], ["done", "Finished"], ["weak", "Weak: under 60% right"]];
const SORTS: [string, string][] = [["", "Syllabus order"], ["most", "Most asked first"], ["least", "Fewest PYQs first"], ["left", "Most left to attempt"], ["weak", "Lowest accuracy first"], ["latest", "Asked most recently"], ["name", "Name A–Z"]];

type SP = Record<string, string | string[] | undefined>;
const list = (v: string | string[] | undefined) => ([] as string[]).concat(v ?? []).filter(Boolean);
const year = (v: string | string[] | undefined) => { const n = Number(list(v)[0]); return Number.isInteger(n) && n > 1900 ? n : undefined; };

export default async function CoveragePage({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const one = (k: string) => list(sp[k])[0] ?? "";
  const subject = one("subject") in SUBJECT_SHORT ? one("subject") : "MATH";
  const basis: Basis = one("basis") in BASIS_LABEL ? (one("basis") as Basis) : DEFAULT_BASIS[subject];
  const from = year(sp.from), to = year(sp.to);
  const known = (k: string, allowed: string[]) => (allowed.includes(one(k)) ? one(k) : "");
  const show = known("show", ["red", "amber", "green", "empty"]), q = one("q").trim();
  const progress = known("progress", PROGRESS.map(([v]) => v)), sort = known("sort", SORTS.map(([v]) => v));
  const chapterIds = list(sp.chapter);

  const every = await subPatternCoverage(user.id, { from, to }, settingsOf(user).skipUnverified);
  const all = every.filter((r) => r.subject === subject);
  const level = LEVELS[basis];
  const statusOf = (r: CoverageRow) => coverageStatus(onBasis(r, basis)[0], basis);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  // everything but the status chips, so that each chip can show its own count
  const scoped = all.filter((r) => {
    const [count, done] = onBasis(r, basis);
    return (!chapterIds.length || chapterIds.includes(r.chapterId))
      && words.every((w) => `${r.name} ${r.parent ?? ""} ${r.chapter}`.toLowerCase().includes(w))
      && (progress === "new" ? count > 0 && done === 0 : progress === "doing" ? done > 0 && done < count : progress === "left" ? done < count
        : progress === "done" ? count > 0 && done >= count : progress === "weak" ? r.accuracy !== null && r.accuracy < 0.6 : true);
  });
  const inStatus = (r: CoverageRow, s: string) => (s === "" ? true : s === "empty" ? onBasis(r, basis)[0] === 0 : statusOf(r) === s);
  const rows = scoped.filter((r) => inStatus(r, show));
  const left = (r: CoverageRow) => { const [c, d] = onBasis(r, basis); return c - d; };
  const by: Record<string, (a: CoverageRow, b: CoverageRow) => number> = {
    most: (a, b) => onBasis(b, basis)[0] - onBasis(a, basis)[0], least: (a, b) => onBasis(a, basis)[0] - onBasis(b, basis)[0],
    left: (a, b) => left(b) - left(a), weak: (a, b) => (a.accuracy ?? 2) - (b.accuracy ?? 2),
    latest: (a, b) => (b.latest ?? 0) - (a.latest ?? 0) || onBasis(b, basis)[0] - onBasis(a, basis)[0], name: (a, b) => a.name.localeCompare(b.name),
  };

  const chapters = new Map<string, { name: string; all: CoverageRow[]; rows: CoverageRow[] }>();
  for (const r of all) {
    if (!chapters.has(r.chapterId)) chapters.set(r.chapterId, { name: r.chapter, all: [], rows: [] });
    chapters.get(r.chapterId)!.all.push(r);
  }
  for (const r of rows) chapters.get(r.chapterId)!.rows.push(r);

  const total = scoped.reduce((a, r) => a + onBasis(r, basis)[0], 0), done = scoped.reduce((a, r) => a + onBasis(r, basis)[1], 0);
  const count = (s: string) => scoped.filter((r) => inStatus(r, s)).length;
  const current: Record<string, string | string[]> = {
    subject, basis: one("basis") in BASIS_LABEL ? basis : "", show, progress, sort, q, from: from ? String(from) : "", to: to ? String(to) : "", chapter: chapterIds,
  };
  const href = (patch: Record<string, string>) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...current, ...patch })) for (const x of list(v)) qs.append(k, x);
    return `/coverage${qs.size ? `?${qs}` : ""}`;
  };
  const filtered = Boolean(show || progress || q || from || to || chapterIds.length || sort || current.basis);
  const practise = (r: CoverageRow, b: Basis) => {
    const [c, d] = onBasis(r, b);
    const qs = new URLSearchParams({ mode: "pattern", pattern: r.id, sort: "newest", back: href({}), status: d < c ? "unattempted" : "" });
    if (b !== "all") qs.set("tier", b);
    if (from) qs.set("yearFrom", String(from));
    if (to) qs.set("yearTo", String(to));
    return qs.toString();
  };
  const unit = `${BASIS_LABEL[basis] === "All exams" ? "" : `${BASIS_LABEL[basis]} `}PYQs`;
  const span = from || to ? ` · ${from ?? "start"}–${to ?? "now"}` : "";
  const table = (rs: CoverageRow[], withChapter: boolean) => <CoverageTable rows={rs} basis={basis} withChapter={withChapter} practise={practise} />;

  return (
    <div className="space-y-5">
      <PageHeader kicker={`${SUBJECT_SHORT[subject]} · pattern intelligence`} title="Pattern coverage"
        subtitle="Every PYQ belongs to exactly one detailed sub-pattern. See how many unique PYQs the bank holds for each, how recent they are and how many you have practised, so a type you have never seen cannot hide." />
      <HowTo items={[
        `Pick a subject. Status compares the number of unique PYQs with a fixed bar: on Tier-II, Gap is under ${LEVELS["2"].amber}, Thin ${LEVELS["2"].amber}–${LEVELS["2"].green - 1}, Good ${LEVELS["2"].green}+; on Tier-I or all exams, Gap is under ${LEVELS.all.amber}, Thin ${LEVELS.all.amber}–${LEVELS.all.green - 1}, Good ${LEVELS.all.green}+. Near-duplicates are counted once.`,
        "Maths, English and Computer are judged on Tier-II, because ASO merit comes from Tier-II. The bank has few Tier-II papers for Reasoning and GA, so those two are judged on all exams. “Judge on” changes this.",
        "All filters work together, and the practise buttons obey the year range too. They start with questions you have not attempted yet, newest first.",
        "A gap means the bank is short of past questions of that type, not that SSC never asks it. Fill it with official papers in the PDF Library or practise it from a standard book: the site never invents questions.",
        "Sub-patterns are assigned from each question's wording and answer, so a small share sit in a neighbouring one (GA has the most). Open a sub-pattern to see its questions.",
      ]} />

      {one("empty") && <div className="card-flat border-l-4 border-l-warn px-4 py-3 text-sm">No questions are left for that choice: you have attempted them all, or the bank has none that can be answered. Use another button on the row to re-attempt.</div>}

      <nav className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5" aria-label="Subject">
        {Object.entries(SUBJECT_SHORT).map(([code, name]) => {
          const mine = every.filter((r) => r.subject === code), b = one("basis") in BASIS_LABEL ? basis : DEFAULT_BASIS[code];
          const good = mine.filter((r) => coverageStatus(onBasis(r, b)[0], b) === "green").length;
          return (
            <Link key={code} href={`/coverage?${new URLSearchParams({ subject: code, ...(current.basis ? { basis } : {}), ...(from ? { from: String(from) } : {}), ...(to ? { to: String(to) } : {}) })}`}
              aria-current={code === subject ? "page" : undefined} className={cx("card-flat block px-3 py-2.5 transition-colors", code === subject ? "!border-violet bg-panel-2" : "hover:bg-panel-2")}>
              <span className="flex items-center gap-2 text-sm font-semibold"><SubjectDot code={code} />{name}</span>
              <span className="mt-0.5 block text-xs tabular-nums text-muted">{mine.length} sub-patterns · {good} good</span>
              <Bar className="mt-1.5" h={4} value={good} max={mine.length} tone="green" />
            </Link>
          );
        })}
      </nav>

      {all.length === 0 ? (
        <Empty title="No sub-patterns yet">Run <code>npm run db:seed</code>, then let the worker classify questions (or restart <code>npm run local</code>).</Empty>
      ) : (<>
        <Form key={JSON.stringify(current)} action="/coverage" className="card space-y-3 p-4">
          <input type="hidden" name="subject" value={subject} />
          {show && <input type="hidden" name="show" value={show} />}
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Search"><input name="q" defaultValue={q} placeholder={`Sub-pattern, e.g. ${EXAMPLE[subject]}`} className="input !py-2" /></Field>
            <div className="text-xs text-muted">Chapter<MultiSelect className="mt-1 text-sm text-text" name="chapter" placeholder="All chapters" defaultValues={chapterIds} options={[...chapters].map(([value, c]) => ({ value, label: `${c.name} (${c.all.length})` }))} /></div>
            <Field label="Judge on"><select name="basis" defaultValue={String(current.basis)} className="select !py-2">
              <option value="">{BASIS_LABEL[DEFAULT_BASIS[subject]]} (usual for {SUBJECT_SHORT[subject]})</option>
              {(["2", "1", "all"] as Basis[]).filter((b) => b !== DEFAULT_BASIS[subject]).map((b) => <option key={b} value={b}>{BASIS_LABEL[b]}</option>)}
            </select></Field>
            <Field label="Your progress"><select name="progress" defaultValue={progress} className="select !py-2">{PROGRESS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
            <Field label="Exam year from"><input name="from" type="number" min={1990} max={2100} defaultValue={from} placeholder="Any" className="input !py-2" /></Field>
            <Field label="Exam year to"><input name="to" type="number" min={1990} max={2100} defaultValue={to} placeholder="Any" className="input !py-2" /></Field>
            <Field label="Sort by"><select name="sort" defaultValue={sort} className="select !py-2">{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
            <div className="flex items-end gap-2">
              <button className="btn btn-primary flex-1">Apply</button>
              {filtered && <Link href={`/coverage?subject=${subject}`} className="btn btn-ghost">Reset</Link>}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Status">
            {[["", "All"], ["red", `Gap · under ${level.amber}`], ["amber", `Thin · ${level.amber}–${level.green - 1}`], ["green", `Good · ${level.green}+`], ["empty", "None at all"]].map(([k, l]) =>
              <Link key={k} href={href({ show: k })} aria-current={show === k ? "true" : undefined} className={cx("chip", show === k && "chip-violet")}>{l} <b className="tabular-nums">{count(k)}</b></Link>)}
          </div>
        </Form>

        <TextFilter n={scoped.reduce((a, r) => a + r.unverified[basis], 0)} where={`among these ${unit}`} />

        <SetSizeBar tab="coverage" what="a Practise button" />

        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <Stat label="Sub-patterns" value={scoped.length} sub={scoped.length === all.length ? `${chapters.size} chapters` : `of ${all.length} in ${SUBJECT_SHORT[subject]}`} />
          <Stat label="Good" tone="green" value={count("green")} sub={`${level.green}+ ${unit}`} />
          <Stat label="Thin" tone="yellow" value={count("amber")} sub={`${level.amber}–${level.green - 1} ${unit}`} />
          <Stat label="Gaps" tone="red" value={count("red")} sub={`${count("empty")} with none at all`} />
          <Stat label="Practised" tone="violet" value={pct(total ? done / total : 0)} sub={`${done.toLocaleString("en-IN")} of ${total.toLocaleString("en-IN")} ${unit}${span}`} />
        </div>

        {rows.length === 0 ? <Empty title="Nothing matches these filters" action={<Link href={`/coverage?subject=${subject}`} className="btn btn-ghost btn-sm">Reset filters</Link>}>Widen the years, choose another status or clear the search.</Empty>
          : sort ? <Card title={`${rows.length} sub-patterns · ${SORTS.find(([k]) => k === sort)?.[1] ?? ""}`}>{table([...rows].sort(by[sort] ?? (() => 0)), true)}</Card>
          : [...chapters].filter(([, c]) => c.rows.length > 0).map(([id, c]) => (
            <Card key={id} title={c.name} action={<span className="flex flex-wrap justify-end gap-1.5 text-xs">
              {c.all.some((r) => r.unverified[basis]) && <span className="chip" title="Questions whose text or options still need checking">{c.all.reduce((a, r) => a + r.unverified[basis], 0)} text unverified</span>}
              {(["green", "amber", "red"] as const).map((s) => <span key={s} className={cx("chip", CHIP[s][1])}>{c.all.filter((r) => statusOf(r) === s).length} {s === "red" ? "gaps" : CHIP[s][0].toLowerCase()}</span>)}
            </span>}>{table(c.rows, false)}</Card>
          ))}
      </>)}
    </div>
  );
}

const EXAMPLE: Record<string, string> = { MATH: "profit", REASONING: "seating", ENGLISH: "tense", GA: "rivers", COMPUTER: "shortcut" };

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-xs text-muted">{label}<span className="mt-1 block text-sm text-text">{children}</span></label>;
}

function CoverageTable({ rows, basis, withChapter, practise }: { rows: CoverageRow[]; basis: Basis; withChapter: boolean; practise: (r: CoverageRow, b: Basis) => string }) {
  const tone = { green: "text-ok", amber: "text-warn", red: "text-bad" } as const;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] table-fixed text-sm">
        <colgroup><col /><col className="w-16" /><col className="w-16" /><col className="w-16" /><col className="w-16" /><col className="w-24" /><col className="w-48" /><col className="w-44" /></colgroup>
        <thead className="text-left text-xs text-muted">
          <tr><th className="py-1">Sub-pattern</th><th className="text-right">Tier-I</th><th className="text-right">Tier-II</th><th className="text-right" title="Every exam, other SSC exams included">All</th><th className="text-right">Latest</th><th className="pl-4">Status</th><th>You ({BASIS_LABEL[basis].toLowerCase().replace("tier-ii", "Tier-II").replace("tier-i", "Tier-I")})</th><th className="text-right">Practise</th></tr>
        </thead>
        <tbody>{rows.map((r) => {
          const [count, done] = onBasis(r, basis), s = coverageStatus(count, basis);
          const num = (b: Basis, v: number) => <td className={cx("text-right tabular-nums", b === basis && cx("font-semibold", tone[s]))}>{v}</td>;
          return (
            <tr key={r.id} className="border-t border-line align-middle">
              <td className="py-1.5 pr-2">
                <Link prefetch={false} href={`/patterns/${r.slug}`} className="font-medium hover:text-violet">{r.name}</Link>
                {(withChapter || r.parent || r.unverified[basis] > 0) && <div className="text-[11px] text-faint">{withChapter ? r.chapter : r.parent}{r.unverified[basis] > 0 && <span className="text-warn">{withChapter || r.parent ? " · " : ""}{r.unverified[basis]} text unverified</span>}</div>}
              </td>
              {num("1", r.tier1)}{num("2", r.tier2)}{num("all", r.total)}
              <td className="text-right tabular-nums text-muted">{r.latest ?? "—"}</td>
              <td className="pl-4"><span className={cx("chip", CHIP[s][1])}>{count === 0 ? "None" : CHIP[s][0]}</span></td>
              <td className="pr-3">
                {count === 0 ? <span className="text-xs text-muted">No PYQ to attempt</span> : (<>
                  <div className="text-xs tabular-nums text-muted">{done}/{count} attempted{r.accuracy !== null && <span className={r.accuracy < 0.6 ? "text-bad" : ""}> · {pct(r.accuracy)} right</span>}</div>
                  <Bar className="mt-1" value={done} max={count} tone={done >= count ? "green" : "brand"} />
                </>)}
              </td>
              <td className="text-right">
                <span className="inline-flex gap-1.5">
                  {count > 0 && <StartButton go={practise(r, basis)} className="btn btn-primary btn-sm" title={`Practise this sub-pattern: ${BASIS_LABEL[basis]}`}><Play size={13} /> {basis === "all" ? "Practise" : BASIS_LABEL[basis]}</StartButton>}
                  {basis !== "all" && r.total > count && <StartButton go={practise(r, "all")} className="btn btn-ghost btn-sm" title="Practise the PYQs of every exam">All</StartButton>}
                  {basis === "all" && r.tier2 > 0 && r.tier2 < r.total && <StartButton go={practise(r, "2")} className="btn btn-ghost btn-sm" title="Practise only the Tier-II PYQs">Tier-II</StartButton>}
                </span>
              </td>
            </tr>
          );
        })}</tbody>
      </table>
    </div>
  );
}

import { Play } from "lucide-react";
import Link from "next/link";
import { Bar, Card, Empty, HowTo, PageHeader, Stat, cx, pct } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { COVERAGE_LEVELS, type CoverageRow, type CoverageStatus, subPatternCoverage } from "@/lib/coverage";

export const metadata = { title: "Pattern coverage" };

const STATUS: Record<CoverageStatus, { label: string; chip: string }> = {
  red: { label: `Gap · < ${COVERAGE_LEVELS.amber} Tier-II`, chip: "chip-red" },
  amber: { label: `Thin · ${COVERAGE_LEVELS.amber}–${COVERAGE_LEVELS.green - 1} Tier-II`, chip: "chip-yellow" },
  green: { label: `Good · ${COVERAGE_LEVELS.green}+ Tier-II`, chip: "chip-green" },
};
const FILTERS: [string, string][] = [["", "All"], ["red", "Gaps"], ["amber", "Thin"], ["green", "Good"], ["empty", "No PYQs at all"], ["todo", "Tier-II not finished"]];

function practiseHref(r: CoverageRow, tier2: boolean) {
  const left = tier2 ? r.attempted2 < r.tier2 : r.attempted < r.total;
  const qs = new URLSearchParams({ mode: "pattern", pattern: r.id, limit: "all", sort: "newest", back: "/coverage", status: left ? "unattempted" : "" });
  if (tier2) qs.set("tier", "2");
  return `/practice/start?${qs}`;
}

export default async function CoveragePage({ searchParams }: { searchParams: Promise<{ show?: string; chapter?: string; empty?: string }> }) {
  const user = await requireUser();
  const { show = "", chapter, empty } = await searchParams;
  const all = await subPatternCoverage(user.id);
  const keep = (r: CoverageRow) =>
    (!chapter || r.chapterId === chapter) &&
    (show === "" ? true : show === "empty" ? r.total === 0 : show === "todo" ? r.attempted2 < r.tier2 : r.status === show);
  const rows = all.filter(keep);
  const chapters = new Map<string, { name: string; rows: CoverageRow[] }>();
  for (const r of all) if (!chapters.has(r.chapterId)) chapters.set(r.chapterId, { name: r.chapter, rows: [] });
  for (const r of rows) chapters.get(r.chapterId)!.rows.push(r);

  const count = (s: CoverageStatus) => all.filter((r) => r.status === s).length;
  const t2 = all.reduce((a, r) => a + r.tier2, 0), t2Done = all.reduce((a, r) => a + r.attempted2, 0);
  const href = (p: { show?: string; chapter?: string }) => {
    const qs = new URLSearchParams();
    const s = p.show ?? show, c = "chapter" in p ? p.chapter : chapter;
    if (s) qs.set("show", s);
    if (c) qs.set("chapter", c);
    return `/coverage${qs.size ? `?${qs}` : ""}`;
  };

  return (
    <div className="space-y-6">
      <PageHeader kicker="Maths · pattern intelligence" title="Pattern coverage"
        subtitle="Every Maths PYQ belongs to exactly one detailed sub-pattern. This page shows, for each sub-pattern, how many unique Tier-I and Tier-II PYQs the bank holds and how many you have practised — so a pattern you have never seen cannot hide." />
      <HowTo items={[
        `Status is judged on Tier-II PYQs, because ASO merit comes from Tier-II: Gap = fewer than ${COVERAGE_LEVELS.amber}, Thin = ${COVERAGE_LEVELS.amber}–${COVERAGE_LEVELS.green - 1}, Good = ${COVERAGE_LEVELS.green} or more. Near-duplicate questions are counted once.`,
        "“Tier-II” practises only that sub-pattern's Tier-II PYQs; “All” uses every tier. Both start with questions you have not attempted yet, newest first.",
        "A red row means the bank is short of past Tier-II questions for that type. Fill it by uploading official Tier-II papers in the PDF Library — the site never invents questions. Until then, practise it from a standard book.",
        "Sub-patterns come from keyword rules, so a few questions can sit in a neighbouring sub-pattern; each sub-pattern's page lists its questions.",
      ]} />

      {empty && <div className="card-flat border-l-4 border-l-warn px-4 py-3 text-sm">No questions are left for that choice: you have attempted them all, or the bank has none of that tier. Use “All” on the row to re-attempt.</div>}
      {all.length === 0 ? (
        <Empty title="No sub-patterns yet">Run <code>npm run db:seed</code>, then let the worker classify questions (or restart <code>npm run local</code>).</Empty>
      ) : (<>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <Stat label="Sub-patterns" value={all.length} sub={`${chapters.size} chapters`} />
          <Stat label="Good" tone="green" value={count("green")} sub={`${COVERAGE_LEVELS.green}+ Tier-II PYQs`} />
          <Stat label="Thin" tone="yellow" value={count("amber")} sub={`${COVERAGE_LEVELS.amber}–${COVERAGE_LEVELS.green - 1} Tier-II PYQs`} />
          <Stat label="Gaps" tone="red" value={count("red")} sub={`${all.filter((r) => r.tier2 === 0).length} with no Tier-II PYQ · ${all.filter((r) => r.total === 0).length} with none at all`} />
          <Stat label="Tier-II practised" tone="violet" value={pct(t2 ? t2Done / t2 : 0)} sub={`${t2Done} of ${t2} unique Tier-II PYQs`} />
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">{FILTERS.map(([k, l]) => <Link key={k} href={href({ show: k })} className={`chip ${show === k ? "chip-violet" : ""}`}>{l}</Link>)}</div>
          <div className="flex flex-wrap gap-1.5">
            <Link href={href({ chapter: undefined })} className={`chip ${!chapter ? "chip-violet" : ""}`}>All chapters</Link>
            {[...chapters].map(([id, c]) => <Link key={id} href={href({ chapter: id })} className={`chip ${chapter === id ? "chip-violet" : ""}`}>{c.name}</Link>)}
          </div>
        </div>

        {rows.length === 0 && <Empty title="Nothing matches this filter">Try another filter above.</Empty>}

        {[...chapters].filter(([, c]) => c.rows.length > 0).map(([id, c]) => {
          const mine = all.filter((r) => r.chapterId === id);
          return (
            <Card key={id} title={c.name}
              action={<span className="flex flex-wrap gap-1.5 text-xs">
                {(["green", "amber", "red"] as const).map((s) => <span key={s} className={`chip ${STATUS[s].chip}`}>{mine.filter((r) => r.status === s).length} {s === "green" ? "good" : s === "amber" ? "thin" : "gaps"}</span>)}
              </span>}>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] table-fixed text-sm">
                  <colgroup><col /><col className="w-16" /><col className="w-16" /><col className="w-16" /><col className="w-44" /><col className="w-48" /><col className="w-44" /></colgroup>
                  <thead className="text-left text-xs text-muted">
                    <tr><th className="py-1">Sub-pattern</th><th className="text-right">Tier-I</th><th className="text-right">Tier-II</th><th className="text-right">Latest</th><th className="pl-4">Status</th><th>You (all tiers)</th><th className="text-right">Practise</th></tr>
                  </thead>
                  <tbody>{c.rows.map((r) => (
                    <tr key={r.id} className="border-t border-line align-middle">
                      <td className="py-1.5 pr-2">
                        <Link href={`/patterns/${r.slug}`} className="font-medium hover:text-violet">{r.name}</Link>
                        {r.parent && <div className="text-[11px] text-faint">{r.parent}</div>}
                      </td>
                      <td className="text-right tabular-nums">{r.tier1}</td>
                      <td className={cx("text-right font-semibold tabular-nums", r.status === "red" ? "text-bad" : r.status === "amber" ? "text-warn" : "text-ok")}>{r.tier2}</td>
                      <td className="text-right tabular-nums text-muted">{r.latest ?? "—"}</td>
                      <td className="pl-4"><span className={`chip ${STATUS[r.status].chip}`}>{STATUS[r.status].label}</span></td>
                      <td className="w-40">
                        {r.total === 0 ? <span className="text-xs text-muted">No PYQ in the bank</span> : (<>
                          <div className="text-xs tabular-nums text-muted">{r.attempted}/{r.total} attempted{r.tier2 > 0 && ` · T-II ${r.attempted2}/${r.tier2}`}</div>
                          <Bar className="mt-1" value={r.attempted} max={r.total} tone={r.attempted >= r.total ? "green" : "brand"} />
                        </>)}
                      </td>
                      <td className="text-right">
                        <span className="inline-flex gap-1.5">
                          {r.tier2 > 0 && <Link prefetch={false} href={practiseHref(r, true)} className="btn btn-primary btn-sm" title="Practise this sub-pattern's Tier-II PYQs"><Play size={13} /> Tier-II</Link>}
                          {r.total > 0 && <Link prefetch={false} href={practiseHref(r, false)} className="btn btn-ghost btn-sm" title="Practise every PYQ of this sub-pattern">All</Link>}
                        </span>
                      </td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </Card>
          );
        })}
      </>)}
    </div>
  );
}

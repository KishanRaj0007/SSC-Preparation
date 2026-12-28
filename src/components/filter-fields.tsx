import { db } from "@/lib/db";
import { textStatusByChapter } from "@/lib/text-status";
import { MultiSelect } from "./multi-select";
import { SUBJECT_SHORT } from "./ui";

export const STATUS_OPTIONS: [string, string][] = [
  ["", "Any status"], ["unattempted", "Unattempted"], ["attempted", "Attempted"], ["solved", "Solved (last attempt correct)"], ["incorrect", "Last attempt wrong"],
  ["red", "Red (weak)"], ["yellow", "Yellow"], ["green", "Green"], ["guessed", "Guessed before"], ["slow", "Too slow"],
  ["bookmarked", "Bookmarked"], ["due", "Due today"], ["overdue", "Overdue"], ["mastered", "Mastered"], ["unmastered", "Not mastered"],
  ["errors", "Open in Error Notebook"], ["inbank", "Marked Up-solve"],
];
export const VERIFY_OPTIONS: [string, string][] = [
  ["", "Any verification"], ["verified", "Answer verified"], ["text_unverified", "Text unverified"], ["needs_review", "Needs review (any part)"], ["answer_missing", "Answer missing"],
  ["solution_missing", "Solution missing"], ["unresolved", "Unresolved"], ["ai", "AI-drafted solution"],
];

type SP = Record<string, string | string[] | undefined>;
const arr = (v: string | string[] | undefined) => ([] as string[]).concat(v ?? []).flatMap((x) => x.split(",")).filter(Boolean);
const one = (v: string | string[] | undefined) => arr(v)[0] ?? "";

/** Shared filter inputs (GET form fields) for the practice builder, question bank and mock builder.
 *  Subject, chapter, pattern, year and tier accept several values at once. */
export async function FilterFields({ sp, compact, hide = [] }: { sp: SP; compact?: boolean; hide?: string[] }) {
  const [chapters, patterns, years, text] = await Promise.all([
    db.chapter.findMany({ orderBy: [{ subject: { order: "asc" } }, { order: "asc" }], select: { id: true, name: true, subject: { select: { code: true } }, _count: { select: { questions: true } } } }),
    db.pattern.findMany({ where: { parentId: null }, orderBy: [{ subject: { order: "asc" } }, { name: "asc" }], select: { id: true, name: true, frequency: true, subject: { select: { code: true } } } }),
    db.question.groupBy({ by: ["examYear"], where: { examYear: { not: null } }, orderBy: { examYear: "desc" } }),
    textStatusByChapter(),
  ]);
  const bad = new Map(text.map((t) => [t.id, t.unverified]));
  const sel = "input !py-2";
  const yearList = years.map((y) => y.examYear!).filter(Boolean);
  return (
    <div className={compact ? "grid gap-2 sm:grid-cols-2 lg:grid-cols-4" : "grid gap-3 sm:grid-cols-2 lg:grid-cols-3"}>
      <MultiSelect name="subject" placeholder="All subjects" defaultValues={arr(sp.subject)} options={Object.entries(SUBJECT_SHORT).map(([k, v]) => ({ value: k, label: v }))} />
      <MultiSelect name="chapter" placeholder="All chapters" defaultValues={arr(sp.chapter)}
        options={chapters.filter((c) => c._count.questions > 0).map((c) => ({ value: c.id, label: `${c.name} (${c._count.questions}${bad.get(c.id) ? ` · ${bad.get(c.id)} unverified` : ""})`, group: SUBJECT_SHORT[c.subject.code] }))} />
      {!hide.includes("pattern") && (
        <MultiSelect name="pattern" placeholder="All patterns" defaultValues={arr(sp.pattern)}
          options={patterns.map((p) => ({ value: p.id, label: `${p.name}${p.frequency ? ` (${p.frequency})` : ""}`, group: SUBJECT_SHORT[p.subject.code] }))} />
      )}
      <MultiSelect name="tier" placeholder="Tier-I & Tier-II" defaultValues={arr(sp.tier)} options={[{ value: "1", label: "Tier-I" }, { value: "2", label: "Tier-II" }, { value: "0", label: "Tier not stated (older SSC exams)" }]} />
      <MultiSelect name="year" placeholder="Any year (pick several)" defaultValues={arr(sp.year)} options={yearList.map((y) => ({ value: String(y), label: String(y) }))} />
      <div className="flex items-center gap-1.5">
        <select name="yearFrom" defaultValue={one(sp.yearFrom)} className={sel} aria-label="Year from"><option value="">From year</option>{[...yearList].reverse().map((y) => <option key={y} value={y}>{y}</option>)}</select>
        <span className="text-faint">–</span>
        <select name="yearTo" defaultValue={one(sp.yearTo)} className={sel} aria-label="Year to"><option value="">To year</option>{yearList.map((y) => <option key={y} value={y}>{y}</option>)}</select>
      </div>
      {!hide.includes("status") && (
        <select name="status" defaultValue={one(sp.status)} className={sel} aria-label="Status">
          {STATUS_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      )}
      {!hide.includes("verification") && (
        <select name="verification" defaultValue={one(sp.verification)} className={sel} aria-label="Verification">
          {VERIFY_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      )}
      {!hide.includes("difficulty") && (
        <select name="difficulty" defaultValue={one(sp.difficulty)} className={sel} aria-label="Difficulty">
          <option value="">Any difficulty</option>
          {[1, 2, 3, 4, 5].map((d) => <option key={d} value={d}>Difficulty {d}</option>)}
        </select>
      )}
      {!hide.includes("q") && <input name="q" defaultValue={one(sp.q)} placeholder="Keyword search…" className="input !py-2" />}
    </div>
  );
}

export const SORT_OPTIONS: [string, string][] = [
  ["sequential", "Sequential (book / paper order)"], ["newest", "Newest exams first"], ["random", "Random"],
  ["slowest", "Slowest for me first"], ["missed", "Most missed first"],
];

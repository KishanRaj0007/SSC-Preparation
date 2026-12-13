import { db } from "@/lib/db";
import { SUBJECT_SHORT } from "./ui";

export const STATUS_OPTIONS: [string, string][] = [
  ["", "Any status"], ["unattempted", "Unattempted"], ["attempted", "Attempted"], ["incorrect", "Last attempt wrong"],
  ["red", "Red (weak)"], ["yellow", "Yellow"], ["green", "Green"], ["guessed", "Guessed before"], ["slow", "Too slow"],
  ["bookmarked", "Bookmarked"], ["due", "Due today"], ["overdue", "Overdue"], ["mastered", "Mastered"], ["unmastered", "Not mastered"],
];
export const VERIFY_OPTIONS: [string, string][] = [
  ["", "Any verification"], ["verified", "Answer verified"], ["needs_review", "Needs review"], ["answer_missing", "Answer missing"],
  ["solution_missing", "Solution missing"], ["unresolved", "Unresolved"], ["ai", "AI-drafted solution"],
];

/** Shared filter inputs (GET form fields) for the practice builder and the question bank. */
export async function FilterFields({ sp, compact }: { sp: Record<string, string | undefined>; compact?: boolean }) {
  const [chapters, patterns, years] = await Promise.all([
    db.chapter.findMany({ orderBy: [{ subject: { order: "asc" } }, { order: "asc" }], select: { id: true, name: true, subject: { select: { code: true } } } }),
    db.pattern.findMany({ where: { parentId: null }, orderBy: [{ subject: { order: "asc" } }, { name: "asc" }], select: { id: true, name: true, subject: { select: { code: true } } } }),
    db.question.groupBy({ by: ["examYear"], where: { examYear: { not: null } }, orderBy: { examYear: "desc" } }),
  ]);
  const group = <T extends { subject: { code: string } }>(xs: T[]) => {
    const m = new Map<string, T[]>();
    for (const x of xs) m.set(x.subject.code, [...(m.get(x.subject.code) ?? []), x]);
    return [...m.entries()];
  };
  const sel = "input !py-2";
  return (
    <div className={compact ? "grid gap-2 sm:grid-cols-2 lg:grid-cols-4" : "grid gap-3 sm:grid-cols-2 lg:grid-cols-3"}>
      <select name="subject" defaultValue={sp.subject ?? ""} className={sel} aria-label="Subject">
        <option value="">All subjects</option>
        {Object.entries(SUBJECT_SHORT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
      <select name="chapter" defaultValue={sp.chapter ?? ""} className={sel} aria-label="Chapter">
        <option value="">All chapters</option>
        {group(chapters).map(([code, cs]) => (
          <optgroup key={code} label={SUBJECT_SHORT[code]}>{cs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</optgroup>
        ))}
      </select>
      <select name="pattern" defaultValue={sp.pattern ?? ""} className={sel} aria-label="Pattern">
        <option value="">All patterns</option>
        {group(patterns).map(([code, ps]) => (
          <optgroup key={code} label={SUBJECT_SHORT[code]}>{ps.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>
        ))}
      </select>
      <select name="status" defaultValue={sp.status ?? ""} className={sel} aria-label="Status">
        {STATUS_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <select name="verification" defaultValue={sp.verification ?? ""} className={sel} aria-label="Verification">
        {VERIFY_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <select name="year" defaultValue={sp.year ?? ""} className={sel} aria-label="Exam year">
        <option value="">Any year</option>
        {years.map((y) => <option key={y.examYear} value={String(y.examYear)}>{y.examYear}</option>)}
      </select>
      <select name="difficulty" defaultValue={sp.difficulty ?? ""} className={sel} aria-label="Difficulty">
        <option value="">Any difficulty</option>
        {[1, 2, 3, 4, 5].map((d) => <option key={d} value={d}>Difficulty {d}</option>)}
      </select>
      <input name="q" defaultValue={sp.q ?? ""} placeholder="Keyword search…" className="input !py-2" />
    </div>
  );
}

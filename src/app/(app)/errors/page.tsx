import { ErrorCategory } from "@prisma/client";
import { CalendarPlus, Download, Layers, Play, Printer, Timer, Trash2, Zap } from "lucide-react";
import Link from "next/link";
import { deleteError, errorsMiniMock, errorsToRevision, errorToFlashcard, updateError } from "@/app/actions/errors";
import { MultiSelect } from "@/components/multi-select";
import { SetSizeBar, StartButton } from "@/components/set-size";
import { TextFilter } from "@/components/text-filter";
import { Empty, HowTo, PageHeader, SUBJECT_SHORT, SubjectDot } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";
import { ERROR_LABEL } from "@/lib/constants";
import { db } from "@/lib/db";
import { errorQuery, errorWhere, ESP } from "@/lib/error-query";
import { plain } from "@/lib/plain";
import { sqlTextOk, TEXT_UNVERIFIED } from "@/lib/text-status";

export const metadata = { title: "Error notebook" };
const arr = (v: string | string[] | undefined) => ([] as string[]).concat(v ?? []).filter(Boolean);
const SEV: Record<string, string> = { red: "chip-red", yellow: "chip-yellow", green: "chip-green" };

export default async function ErrorsPage({ searchParams }: { searchParams: Promise<ESP> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const view = (sp.view as string) ?? "list";
  const skip = settingsOf(user).skipUnverified;
  const where = errorWhere(user.id, sp, skip);
  const q = errorQuery(sp, ["view"]);
  const [summary, entries, total, chapters, patterns, clusters, mock, unverified] = await Promise.all([
    db.$queryRaw<{ severity: string; resolved: boolean; untagged: boolean; n: bigint; relapsed: bigint }[]>`
      SELECT severity, resolved, category = 'UNTAGGED' AS untagged, count(*) n, count(*) FILTER (WHERE relapsed) relapsed FROM "ErrorEntry" WHERE "userId"=${user.id} GROUP BY 1,2,3`,
    view === "list" ? db.errorEntry.findMany({
      where, orderBy: [{ resolved: "asc" }, { severity: "asc" }, { wrongCount: "desc" }, { updatedAt: "desc" }], take: 80,
      include: { question: { select: { id: true, code: true, text: true, correctKey: true, options: true, subject: { select: { code: true } }, chapter: { select: { name: true } }, patterns: { take: 1, select: { pattern: { select: { id: true, name: true } } } } } } },
    }) : Promise.resolve([]),
    db.errorEntry.count({ where }),
    db.chapter.findMany({ orderBy: [{ subject: { order: "asc" } }, { order: "asc" }], select: { id: true, name: true, subject: { select: { code: true } } } }),
    db.pattern.findMany({ where: { parentId: null }, orderBy: { name: "asc" }, select: { id: true, name: true, subject: { select: { code: true } } } }),
    view === "clusters" ? db.$queryRaw<{ id: string | null; name: string; kind: string; subject: string; n: bigint; red: bigint; wrongs: bigint; untagged: bigint; topcat: string }[]>`
      WITH open AS (
        SELECT e.*, q."chapterId", s.code AS subject, qp."patternId"
        FROM "ErrorEntry" e JOIN "Question" q ON q.id = e."questionId" JOIN "Subject" s ON s.id = q."subjectId"
        LEFT JOIN LATERAL (SELECT "patternId" FROM "QuestionPattern" WHERE "questionId" = q.id ORDER BY confidence DESC LIMIT 1) qp ON true
        WHERE e."userId" = ${user.id} AND NOT e.resolved ${sqlTextOk(skip)})
      SELECT coalesce(o."patternId", o."chapterId") id, coalesce(p.name, c.name, 'Unsorted') name, CASE WHEN o."patternId" IS NOT NULL THEN 'pattern' ELSE 'chapter' END kind,
        min(o.subject) subject, count(*) n, count(*) FILTER (WHERE o.severity = 'red') red, sum(o."wrongCount") wrongs,
        count(*) FILTER (WHERE o.category = 'UNTAGGED') untagged, mode() WITHIN GROUP (ORDER BY o.category) topcat
      FROM open o LEFT JOIN "Pattern" p ON p.id = o."patternId" LEFT JOIN "Chapter" c ON c.id = o."chapterId"
      GROUP BY 1, 2, 3 ORDER BY count(*) FILTER (WHERE o.severity = 'red') DESC, count(*) DESC LIMIT 60` : Promise.resolve([]),
    sp.mock ? db.mockAttempt.findFirst({ where: { id: String(sp.mock), userId: user.id }, select: { title: true } }) : null,
    db.errorEntry.count({ where: { AND: [errorWhere(user.id, sp), { question: TEXT_UNVERIFIED }] } }),
  ]);
  const sum = (f: (r: (typeof summary)[number]) => boolean) => summary.filter(f).reduce((a, r) => a + Number(r.n), 0);
  const open = { red: sum((r) => !r.resolved && r.severity === "red"), yellow: sum((r) => !r.resolved && r.severity === "yellow"), untagged: sum((r) => !r.resolved && r.untagged), resolved: sum((r) => r.resolved), relapsed: summary.filter((r) => !r.resolved).reduce((a, r) => a + Number(r.relapsed), 0) };
  const status = (sp.status as string) ?? "open";
  const sel = "input !py-2";

  return (
    <div className="space-y-5">
      <PageHeader kicker="Learn from mistakes" title="Error notebook" subtitle={`${open.red} red · ${open.yellow} yellow open · ${open.untagged} not tagged yet · ${open.resolved} proven fixed`}
        actions={<div className="flex flex-wrap gap-2">
          <Link href={`/errors/sweep?${q}`} className="btn btn-violet"><Zap size={16} /> Pre-exam sweep</Link>
        </div>} />
      <HowTo items={[
        <>Every wrong answer is added here automatically (tagged &quot;not tagged yet&quot;). So are lucky guesses and <b>ego traps</b> (right, but over twice your target time). You can also add any question by hand, with your own reason, from the player.</>,
        <><b>Red</b> = missed twice or more, missed while you were sure, or relapsed after being fixed. <b>Yellow</b> = first miss, lucky guess or ego trap. <b>Green</b> = proven fixed.</>,
        <>An entry fixes itself only on proof: 2 clean answers in a row in later revisions (3 if it was red). Clean means right, within the target time, not guessed. Miss it again later and it reopens as red, marked <i>relapsed</i>.</>,
        <><b>Clusters</b> group your open mistakes by pattern (or chapter when no pattern is linked). That is where the marks are leaking. Drill the biggest red cluster first.</>,
        <>Use the filters, then <b>Drill</b>, <b>Mini-mock</b> or <b>Push to revision</b> act on exactly what is filtered. Write a <b>My fix</b> and <b>Trap</b> note, then turn the entry into a flashcard.</>,
      ]} />

      {mock && <div className="card border-violet/40 p-3 text-sm"><b>Post-mock triage: {mock.title}.</b> Tag each mistake with a reason below. Untagged ones are listed first. <Link href="/errors" className="ml-2 text-violet">Clear</Link></div>}

      <TextFilter n={unverified} where="in these mistakes" />

      <form className="card space-y-3 p-4">
        <input type="hidden" name="view" value={view} />
        {sp.mock && <input type="hidden" name="mock" value={String(sp.mock)} />}
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <MultiSelect name="subject" placeholder="All subjects" defaultValues={arr(sp.subject)} options={Object.entries(SUBJECT_SHORT).map(([k, v]) => ({ value: k, label: v }))} />
          <MultiSelect name="chapter" placeholder="All chapters" defaultValues={arr(sp.chapter)} options={chapters.map((c) => ({ value: c.id, label: c.name, group: SUBJECT_SHORT[c.subject.code] }))} />
          <MultiSelect name="pattern" placeholder="All patterns" defaultValues={arr(sp.pattern)} options={patterns.map((p) => ({ value: p.id, label: p.name, group: SUBJECT_SHORT[p.subject.code] }))} />
          <MultiSelect name="sev" placeholder="Any severity" defaultValues={arr(sp.sev)} options={[{ value: "red", label: "Red" }, { value: "yellow", label: "Yellow" }, { value: "green", label: "Green" }]} />
          <MultiSelect name="category" placeholder="Any reason" defaultValues={arr(sp.category)} options={Object.values(ErrorCategory).map((c) => ({ value: c, label: ERROR_LABEL[c] ?? c }))} />
          <select name="status" defaultValue={status} className={sel}><option value="open">Open</option><option value="resolved">Proven fixed</option><option value="all">Open and fixed</option></select>
          <select name="origin" defaultValue={(sp.origin as string) ?? ""} className={sel}><option value="">Any origin</option><option value="practice">Practice</option><option value="revision">Revision</option><option value="mock">Mock</option><option value="speed">Speed drill</option><option value="manual">Added by hand</option></select>
          <select name="repeat" defaultValue={(sp.repeat as string) ?? ""} className={sel}><option value="">Any repeat count</option><option value="2">Missed 2+ times</option><option value="3">Missed 3+ times</option></select>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-1.5"><input type="checkbox" name="untagged" value="1" defaultChecked={sp.untagged === "1"} /> Untagged only</label>
          <label className="flex items-center gap-1.5"><input type="checkbox" name="relapsed" value="1" defaultChecked={sp.relapsed === "1"} /> Relapsed only</label>
          <button className="btn btn-primary btn-sm">Apply</button>
          <Link href={`/errors?view=${view}`} className="btn btn-ghost btn-sm">Reset</Link>
          <span className="ml-auto text-muted">{total} match</span>
        </div>
      </form>

      <SetSizeBar tab="errors" what="Drill" />
      <div className="flex flex-wrap items-center gap-2">
        <StartButton go={`mode=errors&eq=${encodeURIComponent(q)}&back=/errors`} className="btn btn-primary btn-sm"><Play size={15} /> Drill these</StartButton>
        <form action={errorsMiniMock} className="flex items-center gap-1"><input type="hidden" name="query" value={q} /><input type="number" name="count" defaultValue={25} min={1} max={200} className="input !w-16 !py-1 text-sm" aria-label="Questions" /><button className="btn btn-ghost btn-sm"><Timer size={15} /> Mini-mock</button></form>
        <form action={errorsToRevision}><input type="hidden" name="query" value={q} /><button className="btn btn-ghost btn-sm"><CalendarPlus size={15} /> Push to today&apos;s revision</button></form>
        <a href={`/api/errors/export?${q}`} className="btn btn-ghost btn-sm"><Download size={15} /> CSV</a>
        <Link href={`/errors/print?${q}`} className="btn btn-ghost btn-sm"><Printer size={15} /> Print / PDF</Link>
        <div className="ml-auto flex gap-1">
          {[["list", "List"], ["clusters", "Pattern clusters"]].map(([k, l]) => <Link key={k} href={`/errors?${errorQuery({ ...sp, view: k })}`} className={`chip ${view === k ? "chip-violet" : ""}`}>{l}</Link>)}
        </div>
      </div>

      {view === "clusters" ? (
        clusters.length === 0 ? <Empty title="No open mistakes">Nothing is leaking right now.</Empty> : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {clusters.map((c) => (
              <div key={`${c.kind}-${c.id}`} className={`card p-4 ${Number(c.red) ? "border-bad/40" : ""}`}>
                <div className="flex items-start gap-2"><SubjectDot code={c.subject} /><div className="min-w-0 flex-1"><div className="truncate font-medium">{c.name}</div><div className="text-[11px] text-muted">{c.kind === "pattern" ? "pattern" : "chapter (no pattern linked)"} · mostly {ERROR_LABEL[c.topcat] ?? c.topcat}</div></div><span className="text-2xl font-semibold">{Number(c.n)}</span></div>
                <div className="mt-2 flex flex-wrap gap-1 text-xs"><span className="chip chip-red">{Number(c.red)} red</span><span className="chip">{Number(c.wrongs)} misses in total</span>{Number(c.untagged) > 0 && <span className="chip chip-yellow">{Number(c.untagged)} untagged</span>}</div>
                {c.id && <div className="mt-3 flex gap-2">
                  <StartButton go={`mode=errors&eq=${encodeURIComponent(`${c.kind}=${c.id}`)}&back=/errors`} className="btn btn-primary btn-sm">Drill mistakes</StartButton>
                  {c.kind === "pattern" && <Link href={`/patterns/${c.id}`} className="btn btn-ghost btn-sm">Study pattern</Link>}
                  <Link href={`/errors?${c.kind}=${c.id}`} className="btn btn-ghost btn-sm">See list</Link>
                </div>}
              </div>
            ))}
          </div>
        )
      ) : entries.length === 0 ? <Empty title={status === "resolved" ? "Nothing proven fixed yet" : "No mistakes match"}>Wrong answers in practice, revision and mocks land here automatically.</Empty> : (
        <ul className="space-y-3">
          {[...entries].sort((a, b) => (sp.mock ? Number(b.category === "UNTAGGED") - Number(a.category === "UNTAGGED") : 0)).map((e) => {
            const opts = e.question.options as { key: string; text: string }[];
            const need = e.severity === "red" ? 3 : 2;
            return (
              <li key={e.id} className="card p-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                  <SubjectDot code={e.question.subject.code} /><Link href={`/questions/${e.question.id}`} className="font-mono hover:text-violet">{e.question.code}</Link>
                  <span>· {e.question.chapter?.name}</span>{e.question.patterns[0] && <Link href={`/patterns/${e.question.patterns[0].pattern.id}`} className="hover:text-violet">· {e.question.patterns[0].pattern.name}</Link>}
                  <span>· {e.mockTitle ? `from ${e.mockTitle}` : e.origin}</span>
                  <span className="ml-auto flex flex-wrap gap-1">
                    <span className={`chip ${SEV[e.severity]}`}>{e.resolved ? "fixed" : e.severity}</span>
                    {e.wrongCount > 1 && <span className="chip chip-red">missed {e.wrongCount}×</span>}
                    {e.relapsed && <span className="chip chip-red">relapsed</span>}
                    {!e.resolved && <span className="chip" title="Clean, in-time answers in a row needed to prove it fixed">proof {e.cleanStreak}/{need}</span>}
                    <span className={`chip ${e.category === "UNTAGGED" ? "chip-yellow" : "chip-info"}`}>{ERROR_LABEL[e.category]}</span>
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm">{plain(e.question.text)}</p>
                {e.lastWrongKey && <p className="mt-1 text-xs"><span className="text-bad">You chose ({e.lastWrongKey}) {plain(opts.find((o) => o.key === e.lastWrongKey)?.text).slice(0, 80)}</span> · <span className="text-ok">answer ({e.question.correctKey}) {plain(opts.find((o) => o.key === e.question.correctKey)?.text).slice(0, 80)}</span></p>}
                {e.category === "UNTAGGED" && (
                  <form action={updateError} className="mt-2 flex flex-wrap gap-1"><input type="hidden" name="id" value={e.id} />
                    <span className="mr-1 self-center text-xs text-muted">Quick reason:</span>
                    {["CONCEPT", "FORMULA_FORGOTTEN", "CALCULATION", "READING", "CARELESSNESS", "TIME_MANAGEMENT", "PATTERN_NOT_RECOGNISED", "FACT_NOT_KNOWN"].map((c) => <button key={c} name="category" value={c} className="chip hover:chip-violet">{ERROR_LABEL[c]}</button>)}
                  </form>
                )}
                <form action={updateError} className="mt-3 grid gap-2 md:grid-cols-[1fr_1fr_auto_auto_auto]">
                  <input type="hidden" name="id" value={e.id} />
                  <input name="remember" defaultValue={e.remember} placeholder="My fix: what to do next time" className="input !py-1.5 text-sm" />
                  <input name="trap" defaultValue={e.trap} placeholder="Trap: what fooled me" className="input !py-1.5 text-sm" />
                  <select name="category" defaultValue={e.category} className="input !w-auto !py-1.5 text-sm">{Object.values(ErrorCategory).map((c) => <option key={c} value={c}>{ERROR_LABEL[c]}</option>)}</select>
                  <select name="severity" defaultValue={e.severity} className="input !w-auto !py-1.5 text-sm"><option value="red">Red</option><option value="yellow">Yellow</option><option value="green">Green</option></select>
                  <button className="btn btn-ghost btn-sm">Save</button>
                </form>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Link prefetch={false} href={`/practice/start?mode=single&q=${e.question.id}`} className="btn btn-violet btn-sm">Re-attempt</Link>
                  <form action={errorToFlashcard}><input type="hidden" name="id" value={e.id} /><button className="btn btn-ghost btn-sm"><Layers size={14} /> To flashcard</button></form>
                  <form action={updateError}><input type="hidden" name="id" value={e.id} /><button name="resolved" value={e.resolved ? "0" : "1"} className="btn btn-ghost btn-sm" title="Normally this happens on proof; use it only if you are sure">{e.resolved ? "Reopen" : "Mark fixed"}</button></form>
                  <form action={deleteError} className="ml-auto"><input type="hidden" name="id" value={e.id} /><button className="btn btn-ghost btn-sm text-faint hover:text-bad" title="Delete entry"><Trash2 size={14} /></button></form>
                </div>
              </li>
            );
          })}
          {total > entries.length && <li className="text-center text-xs text-muted">Showing {entries.length} of {total}. Narrow the filters to see the rest.</li>}
        </ul>
      )}
    </div>
  );
}

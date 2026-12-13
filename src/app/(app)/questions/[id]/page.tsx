import { CheckCheck, ExternalLink, FileImage, History, Link2, Play } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { addExternalRef, linkPattern, markVerifiedPdf, unlinkDuplicate } from "@/app/actions/content";
import { addToCollection } from "@/app/actions/study";
import { Md } from "@/components/markdown";
import { QuestionEditor } from "@/components/question-editor";
import { Card, ColorChip, PageHeader, SUBJECT_SHORT, VChip } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { readUrl } from "@/lib/storage";
import { plain } from "@/lib/plain";

export const metadata = { title: "Question" };

const ORIGIN: Record<string, string> = { pdf: "from the book (PDF)", curated: "curated", ai: "AI-drafted — verify before trusting", external: "external source", manual: "written / corrected by you" };

export default async function QuestionPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ edit?: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const { edit } = await searchParams;
  const q = await db.question.findUnique({
    where: { id },
    include: {
      subject: true, chapter: true, document: { select: { id: true, title: true } },
      patterns: { include: { pattern: { select: { id: true, slug: true, name: true } } } },
      theory: { include: { theory: { select: { slug: true, title: true, kind: true } } } },
      duplicateOf: { select: { id: true, code: true } }, duplicates: { select: { id: true, code: true, similarity: true } },
      attempts: { where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 20 },
      states: { where: { userId: user.id } },
      errors: { where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 10 },
      notes: { where: { userId: user.id } },
    },
  });
  if (!q) notFound();
  const options = q.options as { key: string; text: string }[];
  const st = q.states[0];
  const page = q.documentId && q.sourcePage ? await db.sourcePage.findUnique({ where: { documentId_pageNo: { documentId: q.documentId, pageNo: q.sourcePage } }, select: { imageKey: true } }) : null;
  const solPage = q.documentId && q.solutionPage && q.solutionPage !== q.sourcePage ? await db.sourcePage.findUnique({ where: { documentId_pageNo: { documentId: q.documentId, pageNo: q.solutionPage } }, select: { imageKey: true } }) : null;
  const [pageUrl, solPageUrl, diagramUrl] = await Promise.all([page?.imageKey ? readUrl(page.imageKey) : null, solPage?.imageKey ? readUrl(solPage.imageKey) : null, q.imageKey ? readUrl(q.imageKey) : null]);
  const refs = (q.externalRefs as { url: string; title?: string; note?: string; checkedAt?: string }[]) ?? [];
  const owner = user.role === "OWNER";
  const collections = await db.collection.findMany({ where: { userId: user.id }, select: { id: true, name: true } });
  const allPatterns = owner && edit ? await db.pattern.findMany({ where: { subjectId: q.subjectId }, orderBy: { name: "asc" }, select: { id: true, name: true } }) : [];

  return (
    <div className="space-y-5">
      <PageHeader kicker={`${SUBJECT_SHORT[q.subject.code]} · ${q.chapter?.name ?? "Unsorted"}`} title={<span className="font-mono text-xl">{q.code}</span>}
        subtitle={<>{q.document?.title}{q.sourcePage ? ` · PDF page ${q.sourcePage}` : ""}{q.sourceSection ? ` · ${q.sourceSection}` : ""}{q.bookNumber ? ` · Q${q.bookNumber}` : ""}</>}
        actions={<div className="flex gap-2">
          <Link prefetch={false} href={`/practice/start?mode=single&q=${q.id}`} className="btn btn-primary btn-sm"><Play className="h-4 w-4" /> Attempt</Link>
          {owner && <Link href={edit ? `/questions/${q.id}` : `/questions/${q.id}?edit=1`} className="btn btn-ghost btn-sm">{edit ? "Close editor" : "Correct / verify"}</Link>}
        </div>} />
      <div className="flex flex-wrap gap-1.5">
        <VChip label="Text" status={q.textStatus} /><VChip label="Options" status={q.optionsStatus} /><VChip label="Answer" status={q.answerStatus} />
        <VChip label="Solution" status={q.solutionStatus} /><VChip label="Source" status={q.sourceStatus} />
        {q.extractConfidence != null && <span className="chip">extraction confidence {(q.extractConfidence * 100).toFixed(0)}%</span>}
      </div>
      {q.reviewNote && <div className="card border-warn/40 p-3 text-sm"><b>Review note:</b> {q.reviewNote}</div>}

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <Card title="Original question">
            {q.examRaw && <div className="mb-2 text-xs text-muted">{q.examRaw}</div>}
            <Md>{q.text}</Md>
            {diagramUrl && <img src={diagramUrl} alt="Diagram" className="mt-3 max-h-96 rounded border border-line" />}
            {q.hasDiagram && !diagramUrl && ![q.text, ...options.map((o) => o.text)].some((t) => t.includes("![")) && <p className="mt-2 text-xs text-warn">This question refers to a figure that is not cropped yet — see the page image.</p>}
            <ol className="mt-3 space-y-1.5">{options.map((o) => <li key={o.key} className="opt flex items-start !cursor-default"><b className="mr-2 shrink-0">({o.key})</b><span className="min-w-0 flex-1"><Md>{o.text}</Md></span></li>)}</ol>
          </Card>
          <details className="card p-4" open={!!edit}>
            <summary className="cursor-pointer font-medium">Answer &amp; solution (study mode)</summary>
            <div className="mt-3 space-y-3">
              <div>Answer: {q.correctKey ? <b className="text-ok">({q.correctKey}) {plain(options.find((o) => o.key === q.correctKey)?.text)}</b> : <span className="text-warn">not known yet</span>}</div>
              {q.answerNote && <p className="text-sm text-warn">{q.answerNote}</p>}
              {q.solution ? <>
                <div className="text-xs text-muted">Solution origin: {ORIGIN[q.solutionOrigin ?? ""] ?? q.solutionOrigin}{q.solutionPage ? ` · PDF page ${q.solutionPage}` : ""}</div>
                <Md>{q.solution}</Md>
              </> : <p className="text-sm text-muted">No solution stored yet.</p>}
              {q.shortMethod && <div><div className="label">Short method</div><Md>{q.shortMethod}</Md></div>}
              {q.altSolution && <div><div className="label">Alternative</div><Md>{q.altSolution}</Md></div>}
            </div>
          </details>
          {owner && edit && (
            <Card title="Manual correction">
              <QuestionEditor q={{ ...q, options }} />
              <form action={markVerifiedPdf} className="mt-4 border-t border-line pt-3">
                <input type="hidden" name="id" value={q.id} />
                <button className="btn btn-violet btn-sm"><CheckCheck className="h-4 w-4" /> I checked everything against the PDF page</button>
                <p className="mt-1 text-xs text-muted">Upgrades extracted / needs-review facets to “verified vs PDF”. Missing answers stay missing.</p>
              </form>
            </Card>
          )}
          {(pageUrl || solPageUrl) && (
            <Card title={<span className="flex items-center gap-2"><FileImage className="h-4 w-4" /> Original page{solPageUrl ? "s" : ""}</span>}>
              <div className="space-y-3">
                {pageUrl && <a href={pageUrl} target="_blank" rel="noreferrer"><img src={pageUrl} alt={`PDF page ${q.sourcePage}`} className="w-full rounded border border-line" loading="lazy" /></a>}
                {solPageUrl && <a href={solPageUrl} target="_blank" rel="noreferrer"><img src={solPageUrl} alt={`PDF page ${q.solutionPage}`} className="w-full rounded border border-line" loading="lazy" /></a>}
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-5">
          <Card title="Your progress">
            {st ? (
              <div className="space-y-1 text-sm">
                <div className="flex items-center gap-2"><ColorChip color={st.color} />{st.mastered && <span className="chip chip-green">mastered</span>}{st.bookmarked && <span className="chip chip-violet">bookmarked</span>}</div>
                <div>Attempts {st.attempts} · correct {st.correct} · wrong {st.wrong} · guessed {st.guessedCount}</div>
                <div>Average {(st.avgTimeMs / 1000).toFixed(0)}s{st.bestTimeMs ? ` · best ${(st.bestTimeMs / 1000).toFixed(0)}s` : ""}</div>
                <div>Next review: {st.dueAt ? st.dueAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium" }) : "—"}{st.suspended ? " (suspended)" : ""}</div>
              </div>
            ) : <p className="text-sm text-muted">Not attempted yet.</p>}
            {collections.length > 0 && (
              <form action={addToCollection} className="mt-3 flex gap-2">
                <input type="hidden" name="questionId" value={q.id} />
                <select name="collectionId" className="input !py-1.5 text-sm">{collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
                <button className="btn btn-ghost btn-sm">Add to collection</button>
              </form>
            )}
          </Card>
          <Card title="Patterns & theory">
            <div className="flex flex-wrap gap-1.5">
              {q.patterns.map((p) => <Link key={p.patternId} href={`/patterns/${p.pattern.slug}`} className="chip chip-violet" title={`linked by ${p.origin}`}>{p.pattern.name}</Link>)}
              {q.theory.map((t) => <Link key={t.theoryId} href={`/theory/${t.theory.slug}`} className="chip chip-info">{t.theory.title}</Link>)}
              {!q.patterns.length && !q.theory.length && <span className="text-sm text-muted">Not linked yet.</span>}
            </div>
            {owner && edit && (
              <form action={linkPattern} className="mt-3 flex gap-2">
                <input type="hidden" name="id" value={q.id} />
                <select name="patternId" className="input !py-1.5 text-sm"><option value="">Link a pattern…</option>{allPatterns.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
                <button className="btn btn-ghost btn-sm">Link</button>
                <button name="remove" value="1" className="btn btn-ghost btn-sm">Unlink</button>
              </form>
            )}
          </Card>
          {(q.duplicateOf || q.duplicates.length > 0) && (
            <Card title={<span className="flex items-center gap-2"><Link2 className="h-4 w-4" /> Duplicates / variations</span>}>
              {q.duplicateOf && <div className="text-sm">Repeat of <Link className="font-mono text-violet" href={`/questions/${q.duplicateOf.id}`}>{q.duplicateOf.code}</Link>{q.similarity != null && ` (${(q.similarity * 100).toFixed(0)}% similar)`}
                {owner && <form action={unlinkDuplicate} className="mt-1"><input type="hidden" name="id" value={q.id} /><button className="btn btn-ghost btn-sm">Not a duplicate — unlink</button></form>}</div>}
              {q.duplicates.map((d) => <div key={d.id} className="text-sm">Repeated as <Link className="font-mono text-violet" href={`/questions/${d.id}`}>{d.code}</Link>{d.similarity != null && ` (${(d.similarity * 100).toFixed(0)}%)`}</div>)}
            </Card>
          )}
          <Card title={<span className="flex items-center gap-2"><History className="h-4 w-4" /> Attempt history</span>}>
            {q.attempts.length === 0 ? <p className="text-sm text-muted">No attempts.</p> : (
              <ul className="space-y-1 text-xs">
                {q.attempts.map((a) => (
                  <li key={a.id} className="flex justify-between gap-2">
                    <span>#{a.attemptNo} · {a.createdAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })} · {a.mode}</span>
                    <span className={a.isCorrect ? "text-ok" : a.isCorrect === false ? "text-bad" : "text-muted"}>
                      {a.selectedKey ? `(${a.selectedKey})` : "skipped"} {(a.timeMs / 1000).toFixed(0)}s{a.guessed ? " guess" : ""}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {q.errors.length > 0 && <div className="mt-3 space-y-1 border-t border-line pt-2 text-xs">{q.errors.map((e) => <div key={e.id}><span className="chip chip-red">{e.category.replaceAll("_", " ").toLowerCase()}</span> {e.remember || e.note}</div>)}</div>}
            {q.notes.map((n) => <div key={n.id} className="mt-3 border-t border-line pt-2 text-sm"><div className="label">Your note</div><Md>{n.body}</Md></div>)}
          </Card>
          <Card title="External references">
            {refs.length === 0 ? <p className="text-sm text-muted">None. External sources are only used to recover or verify unclear items, and are always stored here.</p> : (
              <ul className="space-y-2 text-sm">{refs.map((r, i) => <li key={i}><a href={r.url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-violet hover:underline"><ExternalLink className="h-3 w-3" />{r.title || r.url}</a>{r.note && <div className="text-xs text-muted">{r.note}</div>}</li>)}</ul>
            )}
            {owner && edit && (
              <form action={addExternalRef} className="mt-3 space-y-2">
                <input type="hidden" name="id" value={q.id} />
                <input name="url" placeholder="https://…" className="input !py-1.5 text-sm" required />
                <input name="title" placeholder="Title" className="input !py-1.5 text-sm" />
                <input name="note" placeholder="What it confirmed" className="input !py-1.5 text-sm" />
                <button className="btn btn-ghost btn-sm">Add reference</button>
              </form>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

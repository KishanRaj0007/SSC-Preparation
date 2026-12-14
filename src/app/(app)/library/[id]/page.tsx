import { RefreshCw } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { enqueueJob, retryPages, setPageStatus, updateDocument } from "@/app/actions/library";
import { AutoRefresh } from "@/components/auto-refresh";
import { Card, PageHeader, SUBJECT_SHORT, fmt } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { readUrl } from "@/lib/storage";

export const metadata = { title: "Book report" };
const PAGE_TONE: Record<string, string> = { DONE: "bg-ok/60", NEEDS_REVIEW: "bg-warn/70", FAILED: "bg-bad/80", PENDING: "bg-panel-2", PROCESSING: "bg-violet/70", SKIPPED: "bg-line-2" };

export default async function DocPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ page?: string; show?: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const doc = await db.sourceDocument.findUnique({ where: { id }, include: { subject: true } });
  if (!doc) notFound();
  const [pages, qStats, jobs] = await Promise.all([
    db.sourcePage.findMany({ where: { documentId: id }, orderBy: { pageNo: "asc" }, select: { id: true, pageNo: true, status: true, method: true, questionsFound: true, error: true, confidence: true, section: true } }),
    db.$queryRaw<{ total: bigint; answered: bigint; verified: bigint; review: bigint; unresolved: bigint; solved: bigint; dupes: bigint }[]>`
      SELECT count(*) total, count(*) FILTER (WHERE "correctKey" IS NOT NULL) answered,
        count(*) FILTER (WHERE "answerStatus" IN ('VERIFIED','VERIFIED_PDF') AND "textStatus" IN ('VERIFIED','VERIFIED_PDF')) verified,
        count(*) FILTER (WHERE 'NEEDS_REVIEW' IN ("textStatus","optionsStatus","answerStatus","solutionStatus")) review,
        count(*) FILTER (WHERE 'UNRESOLVED' IN ("textStatus","answerStatus")) unresolved,
        count(*) FILTER (WHERE solution IS NOT NULL) solved, count(*) FILTER (WHERE "duplicateOfId" IS NOT NULL) dupes
      FROM "Question" WHERE "documentId"=${id}`,
    db.ingestJob.findMany({ where: { documentId: id }, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  const q = qStats[0];
  const count = (s: string) => pages.filter((p) => p.status === s).length;
  const sel = sp.page ? await db.sourcePage.findUnique({ where: { documentId_pageNo: { documentId: id, pageNo: Number(sp.page) } } }) : null;
  const selImg = sel?.imageKey ? await readUrl(sel.imageKey) : null;
  const selQs = sel ? await db.question.findMany({ where: { documentId: id, OR: [{ sourcePage: sel.pageNo }, { solutionPage: sel.pageNo }] }, select: { id: true, code: true, bookNumber: true }, orderBy: { bookNumber: "asc" } }) : [];
  const problem = pages.filter((p) => p.status === "FAILED" || p.status === "NEEDS_REVIEW");
  const analysis = doc.analysis as { parse?: Record<string, number>; parseWarnings?: string[]; ratio?: number };
  const running = jobs.some((j) => j.status === "RUNNING" || j.status === "QUEUED");
  const owner = user.role === "OWNER";
  const stat = (l: string, v: number | string, tone = "") => <div className="card p-3"><div className="text-xs text-muted">{l}</div><div className={`text-xl font-semibold ${tone}`}>{v}</div></div>;
  return (
    <div className="space-y-5">
      <AutoRefresh active={running} />
      <PageHeader kicker={`${SUBJECT_SHORT[doc.subject.code]} · ${doc.fileName}`} title={doc.title}
        subtitle={`${doc.pageCount} pages · ${doc.kind ?? "not probed yet"} · parser ${doc.parserProfile} · status ${doc.status.toLowerCase()}`}
        actions={<Link href={`/practice?source=${doc.id}#questions`} className="btn btn-ghost btn-sm">Browse its questions</Link>} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {stat("Pages total", doc.pageCount)}{stat("Pages processed", count("DONE") + count("SKIPPED"), "text-ok")}{stat("Need review", count("NEEDS_REVIEW"), "text-warn")}{stat("Failed", count("FAILED"), "text-bad")}
        {stat("Questions extracted", fmt(Number(q.total)))}{stat("With answer key", fmt(Number(q.answered)))}{stat("Fully verified", fmt(Number(q.verified)), "text-ok")}{stat("Q needing review", fmt(Number(q.review)), "text-warn")}
      </div>
      <p className="text-xs text-muted">Also: {fmt(Number(q.solved))} with a solution · {fmt(Number(q.unresolved))} unresolved · {fmt(Number(q.dupes))} linked as duplicates. “Fully verified” counts only questions whose text and answer were checked against the PDF page by you.</p>
      <Card title="Page map (click a page)">
        <div className="flex flex-wrap gap-[3px]">
          {pages.map((p) => (
            <Link key={p.id} href={`/library/${id}?page=${p.pageNo}`} title={`p.${p.pageNo} · ${p.status.toLowerCase()}${p.questionsFound ? ` · ${p.questionsFound} Q` : ""}${p.error ? ` · ${p.error.slice(0, 80)}` : ""}`}
              className={`h-3.5 w-3.5 rounded-sm ${PAGE_TONE[p.status]} ${sel?.pageNo === p.pageNo ? "ring-2 ring-crimson" : ""}`} aria-label={`Page ${p.pageNo}`} />
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted">{Object.entries(PAGE_TONE).map(([k, c]) => <span key={k} className="flex items-center gap-1"><span className={`h-3 w-3 rounded-sm ${c}`} />{k.toLowerCase().replace("_", " ")} ({count(k)})</span>)}</div>
      </Card>
      {sel && (
        <Card title={`Page ${sel.pageNo}${sel.printedPage ? ` (printed ${sel.printedPage})` : ""} · ${sel.status.toLowerCase()} · ${sel.method ?? "—"}${sel.confidence != null ? ` · confidence ${(sel.confidence * 100).toFixed(0)}%` : ""}`}
          action={<div className="flex gap-1">{sel.pageNo > 1 && <Link className="btn btn-ghost btn-sm" href={`/library/${id}?page=${sel.pageNo - 1}`}>←</Link>}<Link className="btn btn-ghost btn-sm" href={`/library/${id}?page=${sel.pageNo + 1}`}>→</Link></div>}>
          {sel.error && <p className="mb-2 text-sm text-warn">{sel.error}</p>}
          <div className="grid gap-4 lg:grid-cols-2">
            {selImg ? <img src={selImg} alt={`Page ${sel.pageNo}`} className="w-full rounded border border-line" /> : <p className="text-sm text-muted">No page image rendered yet.</p>}
            <div className="space-y-3">
              <pre className="scroll-thin max-h-[70vh] overflow-auto whitespace-pre-wrap rounded bg-panel-2 p-3 font-mono text-xs">{sel.text || "(no extracted text)"}</pre>
              {selQs.length > 0 && <div className="flex flex-wrap gap-1">{selQs.map((x) => <Link key={x.id} href={`/questions/${x.id}`} className="chip chip-violet">{x.code}</Link>)}</div>}
              {owner && <form action={setPageStatus} className="flex gap-2"><input type="hidden" name="pageId" value={sel.id} />
                <button name="status" value="DONE" className="btn btn-ghost btn-sm">Mark checked / done</button>
                <button name="status" value="SKIPPED" className="btn btn-ghost btn-sm">Skip (no questions)</button>
                <button name="status" value="NEEDS_REVIEW" className="btn btn-ghost btn-sm">Needs review</button></form>}
            </div>
          </div>
        </Card>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title={`Problem pages (${problem.length})`}>
          {problem.length === 0 ? <p className="text-sm text-muted">None.</p> : (
            <ul className="scroll-thin max-h-72 space-y-1 overflow-y-auto text-xs">{problem.slice(0, sp.show === "all" ? undefined : 60).map((p) => <li key={p.id}><Link href={`/library/${id}?page=${p.pageNo}`} className="hover:text-violet"><b>p.{p.pageNo}</b> {p.status.toLowerCase()} — {p.error ?? ""}</Link></li>)}</ul>
          )}
          {problem.length > 60 && sp.show !== "all" && <Link href={`/library/${id}?show=all`} className="text-xs text-violet">show all</Link>}
          {owner && problem.length > 0 && (
            <form action={retryPages} className="mt-3 flex gap-2"><input type="hidden" name="documentId" value={id} />
              <select name="engine" className="input !w-auto !py-1.5 text-sm"><option value="">Same engine</option><option value="tesseract">Tesseract OCR (free)</option><option value="claude">Claude vision (paid API)</option><option value="text">PDF text layer</option><option value="hybrid">Hybrid per page (experimental, untested)</option></select>
              <button className="btn btn-ghost btn-sm"><RefreshCw className="h-3.5 w-3.5" /> Re-extract these pages</button></form>
          )}
        </Card>
        <Card title="Parse report & jobs">
          {analysis.parse && <div className="mb-2 flex flex-wrap gap-1 text-xs">{Object.entries(analysis.parse).map(([k, v]) => <span key={k} className="chip">{k}: {String(v)}</span>)}</div>}
          {analysis.parseWarnings?.length ? <details className="mb-3 text-xs"><summary className="cursor-pointer text-warn">{analysis.parseWarnings.length} parser warnings</summary><ul className="scroll-thin mt-1 max-h-48 overflow-y-auto">{analysis.parseWarnings.map((w, i) => <li key={i}>{w}</li>)}</ul></details> : null}
          <ul className="space-y-1 text-xs">{jobs.map((j) => <li key={j.id}><b>{j.type}</b> · {j.status.toLowerCase()} {j.total ? `${j.progress}/${j.total}` : ""} · {j.createdAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}{j.message ? ` · ${j.message}` : ""}</li>)}</ul>
          {owner && (
            <div className="mt-3 flex flex-wrap gap-2">
              {["probe", "extract", "parse"].map((t) => <form key={t} action={enqueueJob}><input type="hidden" name="type" value={t} /><input type="hidden" name="documentId" value={id} /><input type="hidden" name="params" value={JSON.stringify({ chain: t !== "probe" ? false : true })} /><button className="btn btn-ghost btn-sm">Run {t}</button></form>)}
            </div>
          )}
          {owner && (
            <form action={updateDocument} className="mt-4 space-y-2 border-t border-line pt-3">
              <input type="hidden" name="id" value={id} />
              <input name="title" defaultValue={doc.title} className="input !py-1.5 text-sm" />
              <div className="flex gap-2">
                <select name="parserProfile" defaultValue={doc.parserProfile} className="input !py-1.5 text-sm"><option value="auto">auto</option><option value="kiran_ga">kiran_ga</option><option value="generic">generic</option></select>
                <select name="language" defaultValue={doc.language} className="input !py-1.5 text-sm"><option value="eng">eng</option><option value="hin+eng">hin+eng</option></select>
                <button className="btn btn-ghost btn-sm">Save</button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}

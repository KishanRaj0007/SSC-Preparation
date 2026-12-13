import { BookOpen } from "lucide-react";
import Link from "next/link";
import { cancelJob, enqueueJob, retryJob } from "@/app/actions/library";
import { AutoRefresh } from "@/components/auto-refresh";
import { Card, Empty, PageHeader, SUBJECT_SHORT, SubjectDot, fmt } from "@/components/ui";
import { Uploader } from "@/components/uploader";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Library" };

export default async function LibraryPage() {
  const user = await requireUser();
  const [docs, pageCounts, qCounts, jobs] = await Promise.all([
    db.sourceDocument.findMany({ orderBy: { createdAt: "asc" }, include: { subject: { select: { code: true } } } }),
    db.sourcePage.groupBy({ by: ["documentId", "status"], _count: true }),
    db.question.groupBy({ by: ["documentId"], _count: true }),
    db.ingestJob.findMany({ orderBy: { createdAt: "desc" }, take: 15, include: { document: { select: { title: true } } } }),
  ]);
  const running = jobs.some((j) => j.status === "RUNNING" || j.status === "QUEUED");
  const owner = user.role === "OWNER";
  return (
    <div className="space-y-5">
      <AutoRefresh active={running} />
      <PageHeader kicker="Sources" title="Library" subtitle="Each book is processed page by page. A book is only marked processed when every page is done or deliberately skipped." />
      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          {docs.length === 0 ? <Empty title="No books yet">Upload a PDF, or register one from the command line with the worker.</Empty> : docs.map((d) => {
            const pc = (s: string) => pageCounts.find((p) => p.documentId === d.id && p.status === s)?._count ?? 0;
            const done = pc("DONE") + pc("SKIPPED");
            const q = qCounts.find((x) => x.documentId === d.id)?._count ?? 0;
            return (
              <Link key={d.id} href={`/library/${d.id}`} className="card card-hover block p-4">
                <div className="flex items-start gap-3">
                  <BookOpen className="mt-0.5 h-5 w-5 text-violet" />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{d.title}</div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted"><SubjectDot code={d.subject.code} />{SUBJECT_SHORT[d.subject.code]} · {d.pageCount || "?"} pages · {(Number(d.sizeBytes) / 1e6).toFixed(0)} MB · {d.kind ?? "not probed"} · parser {d.parserProfile}</div>
                    <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                      <span className={`chip ${d.status === "PROCESSED" ? "chip-green" : d.status === "FAILED" ? "chip-red" : "chip-yellow"}`}>{d.status.toLowerCase()}</span>
                      <span className="chip">{done}/{d.pageCount || 0} pages done</span>
                      {pc("NEEDS_REVIEW") > 0 && <span className="chip chip-yellow">{pc("NEEDS_REVIEW")} need review</span>}
                      {pc("FAILED") > 0 && <span className="chip chip-red">{pc("FAILED")} failed</span>}
                      {pc("PENDING") > 0 && <span className="chip">{pc("PENDING")} pending</span>}
                      <span className="chip chip-violet">{fmt(q)} questions</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
        <div className="space-y-5">
          {owner && <Card title="Add a book"><Uploader /></Card>}
          <Card title="Worker jobs">
            {jobs.length === 0 ? <p className="text-sm text-muted">No jobs yet.</p> : (
              <ul className="space-y-2 text-xs">
                {jobs.map((j) => (
                  <li key={j.id} className="rounded border border-line p-2">
                    <div className="flex items-center gap-2"><b>{j.type}</b><span className="truncate text-muted">{j.document?.title ?? "all"}</span>
                      <span className={`chip ml-auto ${j.status === "DONE" ? "chip-green" : j.status === "FAILED" ? "chip-red" : j.status === "RUNNING" ? "chip-violet" : ""}`}>{j.status.toLowerCase()}</span></div>
                    {j.total > 0 && <div className="mt-1 h-1.5 overflow-hidden rounded bg-panel-2"><div className="h-full bg-violet" style={{ width: `${(100 * j.progress) / j.total}%` }} /></div>}
                    <div className="mt-1 text-muted">{j.total ? `${j.progress}/${j.total} · ` : ""}{j.message ?? ""}{j.heartbeatAt && j.status === "RUNNING" ? ` · heartbeat ${Math.round((Date.now() - j.heartbeatAt.getTime()) / 1000)}s ago` : ""}</div>
                    {owner && (j.status === "QUEUED" || j.status === "RUNNING") && <form action={cancelJob}><input type="hidden" name="id" value={j.id} /><button className="mt-1 text-bad hover:underline">cancel</button></form>}
                    {owner && (j.status === "FAILED" || j.status === "CANCELLED") && <form action={retryJob}><input type="hidden" name="id" value={j.id} /><button className="mt-1 text-violet hover:underline">retry</button></form>}
                  </li>
                ))}
              </ul>
            )}
            {owner && (
              <div className="mt-3 flex flex-wrap gap-2">
                <form action={enqueueJob}><input type="hidden" name="type" value="classify" /><button className="btn btn-ghost btn-sm">Re-classify patterns</button></form>
                <form action={enqueueJob}><input type="hidden" name="type" value="dedupe" /><button className="btn btn-ghost btn-sm">Re-run dedupe</button></form>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

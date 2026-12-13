import { ErrorCategory } from "@prisma/client";
import { Play } from "lucide-react";
import Link from "next/link";
import { updateError } from "@/app/actions/study";
import { Empty, PageHeader, SubjectDot } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { plain } from "@/lib/plain";

export const metadata = { title: "Error notebook" };
const label = (c: string) => c.replaceAll("_", " ").toLowerCase();

export default async function ErrorsPage({ searchParams }: { searchParams: Promise<{ category?: string; resolved?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const cat = sp.category && sp.category in ErrorCategory ? (sp.category as ErrorCategory) : undefined;
  const resolved = sp.resolved === "1";
  const [counts, entries] = await Promise.all([
    db.errorEntry.groupBy({ by: ["category"], where: { userId: user.id, resolved: false }, _count: true }),
    db.errorEntry.findMany({
      where: { userId: user.id, resolved, ...(cat ? { category: cat } : {}) }, orderBy: { createdAt: "desc" }, take: 100,
      include: { question: { select: { id: true, code: true, text: true, subject: { select: { code: true } }, chapter: { select: { name: true } } } } },
    }),
  ]);
  const ids = [...new Set(entries.map((e) => e.questionId))];
  return (
    <div className="space-y-5">
      <PageHeader kicker="Learn from mistakes" title="Error notebook" subtitle="Why you got it wrong matters more than that you got it wrong. Resolve an entry once you have fixed the underlying gap."
        actions={ids.length ? <Link prefetch={false} href={`/practice/start?mode=weak&limit=40`} className="btn btn-primary"><Play className="h-4 w-4" /> Re-attempt weak questions</Link> : null} />
      <div className="flex flex-wrap gap-2 text-sm">
        <Link href={`/errors${resolved ? "?resolved=1" : ""}`} className={`chip ${!cat ? "chip-violet" : ""}`}>All</Link>
        {Object.values(ErrorCategory).map((c) => {
          const n = counts.find((x) => x.category === c)?._count ?? 0;
          return <Link key={c} href={`/errors?category=${c}${resolved ? "&resolved=1" : ""}`} className={`chip ${cat === c ? "chip-violet" : ""}`}>{label(c)}{n ? ` · ${n}` : ""}</Link>;
        })}
        <Link href={resolved ? "/errors" : "/errors?resolved=1"} className="chip ml-auto">{resolved ? "Show open" : "Show resolved"}</Link>
      </div>
      {entries.length === 0 ? <Empty title={resolved ? "No resolved entries" : "No open errors"}>When you get a question wrong, tag why in the practice player — it lands here.</Empty> : (
        <ul className="space-y-3">
          {entries.map((e) => (
            <li key={e.id} className="card p-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                <SubjectDot code={e.question.subject.code} /><Link href={`/questions/${e.question.id}`} className="font-mono hover:text-violet">{e.question.code}</Link>
                <span>· {e.question.chapter?.name}</span><span>· {e.createdAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</span>
                <span className="chip chip-red ml-auto">{label(e.category)}</span>
              </div>
              <p className="mt-2 line-clamp-2 text-sm">{plain(e.question.text)}</p>
              <form action={updateError} className="mt-3 flex flex-wrap gap-2">
                <input type="hidden" name="id" value={e.id} />
                <input name="remember" defaultValue={e.remember || e.note} placeholder="What will you remember next time?" className="input !py-1.5 min-w-64 flex-1 text-sm" />
                <select name="category" defaultValue={e.category} className="input !w-auto !py-1.5 text-sm">{Object.values(ErrorCategory).map((c) => <option key={c} value={c}>{label(c)}</option>)}</select>
                <button className="btn btn-ghost btn-sm">Save</button>
                <button name="resolved" value={resolved ? "0" : "1"} className="btn btn-ghost btn-sm">{resolved ? "Reopen" : "Mark resolved"}</button>
                <Link prefetch={false} href={`/practice/start?mode=single&q=${e.question.id}`} className="btn btn-violet btn-sm">Re-attempt</Link>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

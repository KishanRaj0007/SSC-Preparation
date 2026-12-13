import { Play } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Md } from "@/components/markdown";
import { Card, PageHeader, SUBJECT_SHORT, pct } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { patternStats } from "@/lib/stats";
import { plain } from "@/lib/plain";

export const metadata = { title: "Pattern" };

export default async function PatternPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser();
  const { slug } = await params;
  const p = await db.pattern.findUnique({
    where: { slug },
    include: {
      subject: true, chapter: true, parent: { select: { slug: true, name: true } },
      variations: { select: { slug: true, name: true, frequency: true } },
      theory: { include: { theory: { select: { slug: true, title: true, kind: true, body: true } } } },
    },
  });
  if (!p) notFound();
  const stat = (await patternStats(user.id, p.subject.code, p.chapterId ?? undefined)).find((x) => x.id === p.id);
  const [years, sample] = await Promise.all([
    db.$queryRaw<{ y: number; n: bigint }[]>`SELECT q."examYear" y, count(*) n FROM "QuestionPattern" qp JOIN "Question" q ON q.id=qp."questionId" WHERE qp."patternId"=${p.id} AND q."examYear" IS NOT NULL GROUP BY 1 ORDER BY 1`,
    db.question.findMany({ where: { patterns: { some: { patternId: p.id } }, duplicateOfId: null }, take: 8, orderBy: { examYear: "desc" }, select: { id: true, code: true, text: true, examRaw: true } }),
  ]);
  const maxY = Math.max(1, ...years.map((y) => Number(y.n)));
  return (
    <div className="space-y-5">
      <PageHeader kicker={`${SUBJECT_SHORT[p.subject.code]} · ${p.chapter?.name ?? "General"}${p.parent ? ` · variation of ${p.parent.name}` : ""}`} title={p.name} subtitle={p.description}
        actions={<Link prefetch={false} href={`/practice/start?mode=pattern&pattern=${p.id}&limit=20`} className="btn btn-primary"><Play className="h-4 w-4" /> Practise this pattern</Link>} />
      {stat && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[["Linked PYQs", stat.total], ["Attempted", `${stat.attempted} (${pct(stat.coverage)})`], ["Accuracy", pct(stat.accuracy)], ["Strong (green)", stat.green], ["Mastery", stat.level.label]].map(([l, v]) => (
            <div key={String(l)} className="card p-3"><div className="text-xs text-muted">{l}</div><div className="text-lg font-semibold">{v}</div></div>
          ))}
        </div>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="How to solve">{p.approach ? <Md>{p.approach}</Md> : <p className="text-sm text-muted">No approach written yet.</p>}</Card>
        <div className="space-y-5">
          {p.shortcuts && <Card title="Shortcuts"><Md>{p.shortcuts}</Md></Card>}
          {p.traps && <Card title="Traps & common mistakes"><Md>{p.traps}</Md></Card>}
        </div>
      </div>
      {p.theory.length > 0 && (
        <Card title="Minimum theory needed">
          <div className="grid gap-3 md:grid-cols-2">{p.theory.map(({ theory: t }) => (
            <Link key={t.slug} href={`/theory/${t.slug}`} className="rounded-lg border border-line p-3 hover:border-line-2">
              <div className="text-xs text-muted">{t.kind.toLowerCase()}</div><div className="font-medium">{t.title}</div>
              <div className="mt-1 line-clamp-3 text-sm text-muted">{t.body.replace(/[#$*`]/g, "")}</div>
            </Link>
          ))}</div>
        </Card>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Year-wise frequency (from linked PYQs)">
          {years.length === 0 ? <p className="text-sm text-muted">No dated questions linked yet.</p> : (
            <div className="space-y-1.5">{years.map((y) => (
              <div key={y.y} className="flex items-center gap-2 text-sm"><span className="w-10 text-muted">{y.y}</span>
                <div className="h-2 rounded bg-crimson/70" style={{ width: `${(Number(y.n) / maxY) * 80}%` }} /><span className="text-xs">{Number(y.n)}</span></div>
            ))}</div>
          )}
          {p.variations.length > 0 && <div className="mt-4"><div className="label">Variations</div><div className="flex flex-wrap gap-1.5">{p.variations.map((v) => <Link key={v.slug} href={`/patterns/${v.slug}`} className="chip chip-violet">{v.name} · {v.frequency}</Link>)}</div></div>}
        </Card>
        <Card title="Recent PYQs of this pattern">
          {sample.length === 0 ? <p className="text-sm text-muted">No questions are linked yet. The classifier links questions by keyword rules; you can also link manually from a question page.</p> : (
            <ul className="space-y-2">{sample.map((q) => <li key={q.id}><Link href={`/questions/${q.id}`} className="block text-sm hover:text-violet"><span className="line-clamp-2">{plain(q.text)}</span><span className="text-xs text-muted">{q.examRaw}</span></Link></li>)}</ul>
          )}
        </Card>
      </div>
    </div>
  );
}

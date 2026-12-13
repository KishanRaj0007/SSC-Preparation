import { notFound, redirect } from "next/navigation";
import { MockPlayer } from "@/components/mock-player";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { MockConfig, MockResponse, submitMock } from "@/lib/mock";
import { readUrl } from "@/lib/storage";

export const metadata = { title: "Mock test" };

export default async function MockPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const m = await db.mockAttempt.findFirst({ where: { id, userId: user.id } });
  if (!m) notFound();
  if (m.submittedAt) redirect(`/mocks/${id}/result`);
  if (Date.now() > m.deadlineAt.getTime() + 60_000) {
    // the tab was closed past the deadline: grade what was autosaved
    await submitMock(user, id, (m.responses ?? {}) as Record<string, MockResponse>);
    redirect(`/mocks/${id}/result`);
  }
  const cfg = m.config as unknown as MockConfig & { warnings?: string[] };
  const qs = await db.question.findMany({ where: { id: { in: m.questionIds } }, select: { id: true, text: true, options: true, imageKey: true, hasDiagram: true, subject: { select: { code: true } } } });
  const byId = new Map(qs.map((q) => [q.id, q]));
  let cursor = 0;
  const sections = cfg.sections.map((s) => {
    const ids = m.questionIds.slice(cursor).filter((x) => byId.get(x)?.subject.code === s.subject).slice(0, s.count);
    cursor += ids.length;
    return { key: s.key, name: s.name, group: s.group ?? null, ids, marks: s.marks, negative: s.negative };
  });
  let t = m.startedAt.getTime();
  const groups = (cfg.groups ?? []).map((g) => { t += g.minutes * 60000; return { key: g.key, name: g.name, endsAt: t }; });
  const questions = await Promise.all(qs.map(async (q) => ({
    id: q.id, text: q.text, options: q.options as { key: string; text: string }[], hasDiagram: q.hasDiagram, diagram: q.imageKey ? await readUrl(q.imageKey) : null,
  })));
  return (
    <div className="space-y-3">
      {cfg.warnings?.length ? <div className="card border-warn/40 p-3 text-xs text-warn">{cfg.warnings.join(" · ")}</div> : null}
      <MockPlayer id={m.id} title={m.title} questions={questions} sections={sections} groups={groups} deadlineAt={m.deadlineAt.getTime()}
        initial={(m.responses ?? {}) as Record<string, MockResponse>} />
    </div>
  );
}

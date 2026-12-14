import { notFound, redirect } from "next/navigation";
import { MockPlayer } from "@/components/mock-player";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { MockConfig, MockResponse, MockState, sectionLayout, submitMock } from "@/lib/mock";
import { readUrl } from "@/lib/storage";

export const metadata = { title: "Mock test" };

export default async function MockPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const m = await db.mockAttempt.findFirst({ where: { id, userId: user.id } });
  if (!m) notFound();
  if (m.submittedAt) redirect(`/mocks/${id}/result`);
  const cfg = m.config as unknown as MockConfig;
  const state = (m.state ?? {}) as MockState;
  const allSectionsOver = cfg.sectionLock && (state.sec ?? 0) >= cfg.sections.length;
  if (allSectionsOver || (!state.pausedAt && Date.now() > m.deadlineAt.getTime() + 60_000)) {
    // the tab was closed past the deadline: grade what was autosaved
    await submitMock(user, id, (m.responses ?? {}) as Record<string, MockResponse>);
    redirect(`/mocks/${id}/result`);
  }
  const qs = await db.question.findMany({ where: { id: { in: m.questionIds } }, select: { id: true, text: true, options: true, imageKey: true, hasDiagram: true, subject: { select: { code: true } } } });
  const byId = new Map(qs.map((q) => [q.id, q]));
  const sections = sectionLayout(cfg, m.questionIds, (x) => byId.get(x)?.subject.code).map(({ sec, ids }) => ({
    key: sec.key, name: sec.name, ids, marks: sec.marks, negative: sec.negative, minutes: sec.minutes ?? null,
  }));
  const questions = await Promise.all(qs.map(async (q) => ({
    id: q.id, text: q.text, options: q.options as { key: string; text: string }[], hasDiagram: q.hasDiagram, diagram: q.imageKey ? await readUrl(q.imageKey) : null,
  })));
  // eslint-disable-next-line react-hooks/purity -- server render: the player syncs its clock to this timestamp
  const serverNow = Date.now();
  return (
    <div className="space-y-3">
      {cfg.warnings?.length ? <div className="card border-warn/40 p-3 text-xs text-warn">{cfg.warnings.join(" · ")}</div> : null}
      <MockPlayer id={m.id} title={m.title} questions={questions} sections={sections} lock={!!cfg.sectionLock} noPause={!!cfg.noPause || ["tier1", "tier2"].includes(m.kind)}
        deadlineAt={m.deadlineAt.getTime()} serverNow={serverNow} state={state} silent={settingsOf(user).silentTimer}
        initial={(m.responses ?? {}) as Record<string, MockResponse>} />
    </div>
  );
}

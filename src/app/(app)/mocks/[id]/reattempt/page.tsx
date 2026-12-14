import { notFound, redirect } from "next/navigation";
import { ReattemptForm } from "@/components/reattempt-form";
import { PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { MockResult } from "@/lib/mock";
import { readUrl } from "@/lib/storage";

export const metadata = { title: "Re-attempt before solutions" };

/** Untimed second pass on wrong and skipped questions; answers are not shown and the mock score does not change. */
export default async function Reattempt({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const m = await db.mockAttempt.findFirst({ where: { id, userId: user.id } });
  if (!m) notFound();
  if (!m.result) redirect(`/mocks/${id}`);
  if (m.reattempt) redirect(`/mocks/${id}/result`);
  const ids = (m.result as unknown as MockResult).perQuestion.filter((p) => p.status !== "correct").map((p) => p.id);
  const qs = await db.question.findMany({ where: { id: { in: ids } }, select: { id: true, text: true, options: true, imageKey: true } });
  const byId = new Map(qs.map((q) => [q.id, q]));
  const questions = await Promise.all(ids.filter((x) => byId.has(x)).map(async (x) => {
    const q = byId.get(x)!;
    return { id: q.id, text: q.text, options: q.options as { key: string; text: string }[], diagram: q.imageKey ? await readUrl(q.imageKey) : null };
  }));
  return (
    <div className="space-y-4">
      <PageHeader kicker="Two-pass review" title={`Re-attempt: ${m.title}`} subtitle="No clock, no answers shown. Solve each one properly. Your mock score does not change; this separates pressure mistakes from real gaps." />
      <ReattemptForm id={m.id} questions={questions} />
    </div>
  );
}

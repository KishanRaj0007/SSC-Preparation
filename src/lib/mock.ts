import "server-only";
import { Prisma, SubjectCode } from "@prisma/client";
import { db } from "./db";
import { recordAttempt } from "./practice";

export type MockSection = {
  key: string;
  name: string;
  subject: SubjectCode;
  count: number;
  marks: number;
  negative: number;
  chapterIds?: string[];
  group?: string; // sections sharing a timed group (e.g. Tier-II "Section I")
};
export type MockConfig = {
  durationMin: number;
  sections: MockSection[];
  groups?: { key: string; name: string; minutes: number }[]; // sectional timing
  selection?: "unattempted-first" | "random" | "weak-first";
  difficulty?: number | null;
  qualifyingNote?: string;
};
export type MockResponse = { key: string | null; timeMs: number; marked: boolean; visited: boolean };

export async function buildMock(userId: string, title: string, cfg: MockConfig, templateId?: string) {
  const ids: string[] = [];
  const warnings: string[] = [];
  for (const sec of cfg.sections) {
    const where: Prisma.QuestionWhereInput = {
      subject: { code: sec.subject },
      duplicateOfId: null,
      correctKey: { not: null },
      answerStatus: { notIn: ["NEEDS_REVIEW", "UNRESOLVED"] },
      optionsStatus: { not: "NEEDS_REVIEW" },
      textStatus: { not: "UNRESOLVED" },
      ...(sec.chapterIds?.length ? { chapterId: { in: sec.chapterIds } } : {}),
      ...(cfg.difficulty ? { difficulty: cfg.difficulty } : {}),
    };
    let pool: { id: string }[] = [];
    if (cfg.selection !== "random") {
      const pref: Prisma.QuestionWhereInput =
        cfg.selection === "weak-first"
          ? { states: { some: { userId, color: { in: ["red", "yellow"] } } } }
          : { states: { none: { userId, attempts: { gt: 0 } } } };
      pool = await randomIds({ AND: [where, pref] }, sec.count);
    }
    if (pool.length < sec.count) {
      const more = await randomIds({ AND: [where, { id: { notIn: pool.map((p) => p.id) } }] }, sec.count - pool.length);
      pool = pool.concat(more);
    }
    if (pool.length < sec.count) warnings.push(`${sec.name}: only ${pool.length}/${sec.count} usable questions in the bank yet`);
    ids.push(...pool.map((p) => p.id));
  }
  if (!ids.length) throw new Error("No usable questions for this mock yet. Import and verify questions first.");
  const now = new Date();
  return db.mockAttempt.create({
    data: {
      userId, templateId, title, config: { ...cfg, warnings } as unknown as Prisma.InputJsonValue, questionIds: ids,
      startedAt: now, deadlineAt: new Date(now.getTime() + cfg.durationMin * 60000 + 5000),
    },
  });
}

async function randomIds(where: Prisma.QuestionWhereInput, take: number) {
  if (take <= 0) return [];
  const count = await db.question.count({ where });
  if (!count) return [];
  // sample: fetch ids (cheap) and shuffle in memory
  const all = await db.question.findMany({ where, select: { id: true }, take: Math.min(count, 5000) });
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.slice(0, take);
}

export function sectionOf(cfg: MockConfig, index: number) {
  let i = index;
  for (const s of cfg.sections) {
    if (i < s.count) return s;
    i -= s.count;
  }
  return cfg.sections[cfg.sections.length - 1];
}

export async function submitMock(user: { id: string; settings: unknown }, mockId: string, responses: Record<string, MockResponse>) {
  const mock = await db.mockAttempt.findFirstOrThrow({ where: { id: mockId, userId: user.id } });
  if (mock.submittedAt) return mock;
  const cfg = mock.config as unknown as MockConfig;
  const qs = await db.question.findMany({
    where: { id: { in: mock.questionIds } },
    select: { id: true, correctKey: true, chapter: { select: { name: true } }, subject: { select: { code: true } } },
  });
  const byId = new Map(qs.map((q) => [q.id, q]));

  // sections in order, mapped by subject+count layout
  const secOrder: { sec: MockSection; ids: string[] }[] = [];
  let cursor = 0;
  for (const sec of cfg.sections) {
    const avail = mock.questionIds.slice(cursor).filter((id) => byId.get(id)?.subject.code === sec.subject).slice(0, sec.count);
    cursor += avail.length;
    secOrder.push({ sec, ids: avail });
  }

  let score = 0, max = 0;
  const sections = secOrder.map(({ sec, ids }) => {
    let c = 0, w = 0, u = 0, t = 0;
    for (const id of ids) {
      const r = responses[id];
      const q = byId.get(id)!;
      t += r?.timeMs ?? 0;
      if (!r?.key) u++;
      else if (r.key === q.correctKey) c++;
      else w++;
    }
    const s = c * sec.marks - w * sec.negative;
    score += s;
    max += ids.length * sec.marks;
    return { key: sec.key, name: sec.name, subject: sec.subject, total: ids.length, correct: c, wrong: w, unattempted: u,
      score: s, max: ids.length * sec.marks, accuracy: c + w ? c / (c + w) : null, timeSec: Math.round(t / 1000) };
  });

  const chapterAgg = new Map<string, { name: string; c: number; w: number; t: number }>();
  const perQuestion = mock.questionIds.map((id) => {
    const q = byId.get(id);
    const r = responses[id];
    const status = !r?.key ? "unattempted" : r.key === q?.correctKey ? "correct" : "wrong";
    const ch = q?.chapter?.name ?? "Unsorted";
    const a = chapterAgg.get(ch) ?? { name: ch, c: 0, w: 0, t: 0 };
    if (status === "correct") a.c++;
    if (status === "wrong") a.w++;
    a.t += r?.timeMs ?? 0;
    chapterAgg.set(ch, a);
    return { id, status, timeSec: Math.round((r?.timeMs ?? 0) / 1000), marked: !!r?.marked };
  });
  const topics = [...chapterAgg.values()].map((a) => ({ ...a, accuracy: a.c + a.w ? a.c / (a.c + a.w) : null }));
  const strong = topics.filter((t) => t.c + t.w >= 2 && (t.accuracy ?? 0) >= 0.8).map((t) => t.name);
  const weak = topics.filter((t) => t.c + t.w >= 2 && (t.accuracy ?? 1) < 0.5).map((t) => t.name);
  const slowest = [...perQuestion].sort((a, b) => b.timeSec - a.timeSec).slice(0, 5);
  const negLoss = sections.reduce((a, s) => a + s.wrong * (cfg.sections.find((x) => x.key === s.key)?.negative ?? 0), 0);

  const next: string[] = [];
  if (negLoss >= 6) next.push(`Negative marking cost you ${negLoss} marks — skip questions you cannot narrow to two options.`);
  for (const s of sections) {
    if (s.accuracy != null && s.accuracy < 0.7) next.push(`${s.name}: ${Math.round(s.accuracy * 100)}% accuracy — practise its weak chapters before the next mock.`);
    if (s.unattempted > s.total * 0.2) next.push(`${s.name}: ${s.unattempted} left unattempted — work on speed in this section.`);
  }
  if (weak.length) next.push(`Weak topics in this mock: ${weak.join(", ")}.`);

  // record mock answers as real attempts (they feed revision and analytics)
  for (const id of mock.questionIds) {
    const r = responses[id];
    if (!r?.key) continue;
    await recordAttempt(user, { questionId: id, selectedKey: r.key, timeMs: r.timeMs, confidence: 2, guessed: false, hintUsed: false, mode: "mock", mockAttemptId: mock.id });
  }

  return db.mockAttempt.update({
    where: { id: mock.id },
    data: {
      responses: responses as unknown as Prisma.InputJsonValue, submittedAt: new Date(), score, maxScore: max,
      result: { sections, topics, strong, weak, slowest, negativeLoss: negLoss, perQuestion, next } as unknown as Prisma.InputJsonValue,
    },
  });
}

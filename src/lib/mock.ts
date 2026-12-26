import "server-only";
import { Prisma, SubjectCode } from "@prisma/client";
import { settingsOf, targetSec } from "./auth";
import { db } from "./db";
import { recordAttempt } from "./practice";
import { textOk } from "./text-status";

export type MockSection = {
  key: string;
  name: string;
  subject: SubjectCode;
  count: number;
  marks: number;
  negative: number;
  minutes?: number; // own timer when the mock uses a sectional lock
  chapterIds?: string[];
  patternIds?: string[];
  group?: string; // legacy (2025 shared-time groups)
};
export type Selection = "unattempted-first" | "random" | "weak-first" | "errors" | "recent" | "slow" | "bookmarked";
export type MockConfig = {
  durationMin: number;
  sections: MockSection[];
  groups?: { key: string; name: string; minutes: number }[]; // legacy sectional groups
  sectionLock?: boolean; // 2026 pattern: fixed order, own timer per section, no going back, no carry-over
  noPause?: boolean;
  blueprint?: boolean; // sample chapters by their weight in real CGL papers
  includeDest?: boolean;
  selection?: Selection;
  difficulty?: number | null;
  yearFrom?: number;
  yearTo?: number;
  tiers?: number[];
  qualifyingNote?: string;
  layout?: { key: string; ids: string[] }[]; // fixed at build time
  warnings?: string[];
  blueprintNote?: string;
};
export type MockResponse = { key: string | null; timeMs: number; marked: boolean; visited: boolean; visits?: number[] };
export type MockState = { sec?: number; secEndsAt?: number; pausedAt?: number | null; pausedMs?: number };

export const FULL_KINDS = ["tier1", "tier2"];
export const KIND_LABEL: Record<string, string> = { tier1: "Tier-I", tier2: "Tier-II", sectional: "Sectional", custom: "Custom", errors: "Error mock", retake: "Retake", paper: "Official paper (timed)" };

const usable: Prisma.QuestionWhereInput = {
  duplicateOfId: null, correctKey: { not: null }, answerStatus: { notIn: ["NEEDS_REVIEW", "UNRESOLVED"] },
  optionsStatus: { not: "NEEDS_REVIEW" }, textStatus: { not: "UNRESOLVED" },
};

function shuffle<T>(a: T[]) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

async function randomIds(where: Prisma.QuestionWhereInput, take: number) {
  if (take <= 0) return [] as string[];
  const all = await db.question.findMany({ where, select: { id: true }, take: 8000 });
  return shuffle(all.map((r) => r.id)).slice(0, take);
}

/** Largest-remainder split of `n` across weights. */
export function apportion(n: number, weights: number[]) {
  const total = weights.reduce((a, b) => a + b, 0);
  if (!total) return weights.map(() => 0);
  const raw = weights.map((w) => (w / total) * n);
  const out = raw.map(Math.floor);
  let left = n - out.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) { if (left-- <= 0) break; out[i]++; }
  return out;
}

function poolWhere(userId: string, sel: Selection | undefined): Prisma.QuestionWhereInput | null {
  switch (sel) {
    case "weak-first": return { states: { some: { userId, color: { in: ["red", "yellow"] } } } };
    case "errors": return { errors: { some: { userId, resolved: false, severity: { in: ["red", "yellow"] } } } };
    case "recent": return { examYear: { gte: 2022 } };
    case "slow": return { OR: [{ states: { some: { userId, needsSpeed: true } } }, { errors: { some: { userId, category: "TIME_MANAGEMENT", resolved: false } } }] };
    case "bookmarked": return { states: { some: { userId, bookmarked: true } } };
    case "random": return null;
    default: return { states: { none: { userId, attempts: { gt: 0 } } } };
  }
}

/** Picks questions for every section. Strict pools (errors, bookmarked) never fall back to other questions. */
export async function buildMock(userId: string, title: string, cfg: MockConfig, opts: { templateId?: string; kind?: string; seq?: number | null; retakeOf?: string; questionIds?: string[]; layout?: MockConfig["layout"]; attemptNo?: number } = {}) {
  const kind = opts.kind ?? "custom";
  const warnings: string[] = [];
  let layout = opts.layout;
  let ids = opts.questionIds ?? [];

  if (!opts.questionIds) {
    layout = [];
    const skipText = settingsOf(await db.user.findUniqueOrThrow({ where: { id: userId }, select: { settings: true } })).skipUnverified;
    // never repeat a question across full-length mocks
    const used = FULL_KINDS.includes(kind)
      ? (await db.mockAttempt.findMany({ where: { userId, kind: { in: FULL_KINDS } }, select: { questionIds: true } })).flatMap((m) => m.questionIds)
      : [];
    const usedSet = new Set(used);
    const pref = poolWhere(userId, cfg.selection);
    const strict = cfg.selection === "errors" || cfg.selection === "bookmarked";
    const taken = new Set<string>();
    let blueprintUsed = false;

    for (const sec of cfg.sections) {
      const base: Prisma.QuestionWhereInput = {
        AND: [
          usable,
          textOk(skipText),
          { subject: { code: sec.subject } },
          sec.chapterIds?.length ? { chapterId: { in: sec.chapterIds } } : {},
          sec.patternIds?.length ? { patterns: { some: { patternId: { in: sec.patternIds } } } } : {},
          cfg.difficulty ? { difficulty: cfg.difficulty } : {},
          cfg.yearFrom ? { examYear: { gte: cfg.yearFrom } } : {},
          cfg.yearTo ? { examYear: { lte: cfg.yearTo } } : {},
          cfg.tiers?.length ? { examTier: { in: cfg.tiers } } : {},
        ],
      };
      const pick = async (extra: Prisma.QuestionWhereInput, n: number) => {
        const notIn = [...taken, ...usedSet];
        const r = await randomIds({ AND: [base, extra, notIn.length ? { id: { notIn } } : {}] }, n);
        r.forEach((x) => taken.add(x));
        return r;
      };
      const fill = async (extra: Prisma.QuestionWhereInput, n: number) => {
        let got = pref ? await pick({ AND: [extra, pref] }, n) : [];
        if (!strict && got.length < n) got = got.concat(await pick(extra, n - got.length));
        return got;
      };

      let secIds: string[] = [];
      if (cfg.blueprint && !sec.chapterIds?.length && !sec.patternIds?.length) {
        // chapter weight = how often the chapter appears in real SSC CGL papers in this bank
        const rows = await db.$queryRaw<{ chapterId: string; n: bigint }[]>`
          SELECT q."chapterId", count(*) n FROM "Question" q JOIN "Subject" s ON s.id = q."subjectId"
          WHERE s.code = ${sec.subject}::"SubjectCode" AND q."examName" ILIKE '%CGL%' AND q."chapterId" IS NOT NULL AND q."duplicateOfId" IS NULL
          GROUP BY 1`;
        if (rows.length) {
          blueprintUsed = true;
          const quota = apportion(sec.count, rows.map((r) => Number(r.n)));
          for (let i = 0; i < rows.length; i++) if (quota[i]) secIds = secIds.concat(await fill({ chapterId: rows[i].chapterId }, quota[i]));
        }
      }
      if (secIds.length < sec.count) secIds = secIds.concat(await fill({}, sec.count - secIds.length));
      if (secIds.length < sec.count) {
        warnings.push(`${sec.name}: only ${secIds.length}/${sec.count} ${strict ? "questions in this pool" : usedSet.size ? "unused usable questions left (full mocks never repeat questions)" : "usable questions in the bank"}`);
      }
      layout.push({ key: sec.key, ids: secIds });
      ids = ids.concat(secIds);
    }
    if (blueprintUsed) cfg = { ...cfg, blueprintNote: "Chapters were sampled in proportion to how often each appears in real SSC CGL papers in this bank. Reading-comprehension passages are not grouped: the source data stores each passage question on its own." };
  }
  if (!ids.length) throw new Error("No usable questions match this mock. Loosen the filters or choose another pool.");

  const now = new Date();
  const totalMin = cfg.sectionLock ? cfg.sections.reduce((a, s) => a + (s.minutes ?? 0), 0) || cfg.durationMin : cfg.durationMin;
  const state: MockState = cfg.sectionLock ? { sec: 0, secEndsAt: now.getTime() + (cfg.sections[0].minutes ?? cfg.durationMin) * 60000 } : {};
  return db.mockAttempt.create({
    data: {
      userId, templateId: opts.templateId, title, kind, seq: opts.seq ?? null, retakeOf: opts.retakeOf ?? null, attemptNo: opts.attemptNo ?? 1,
      config: { ...cfg, layout, warnings } as unknown as Prisma.InputJsonValue, questionIds: ids, state: state as Prisma.InputJsonValue,
      startedAt: now, deadlineAt: new Date(now.getTime() + totalMin * 60000 + 5000),
    },
  });
}

/** Sections with their question ids, in order (older mocks are reconstructed by subject). */
export function sectionLayout(cfg: MockConfig, questionIds: string[], subjectOf: (id: string) => string | undefined) {
  if (cfg.layout?.length) return cfg.sections.map((s) => ({ sec: s, ids: cfg.layout!.find((l) => l.key === s.key)?.ids ?? [] }));
  let cursor = 0;
  return cfg.sections.map((s) => {
    const ids = questionIds.slice(cursor).filter((x) => subjectOf(x) === s.subject).slice(0, s.count);
    cursor += ids.length;
    return { sec: s, ids };
  });
}

/** Moves a section-locked mock to its next section (server-side, so a refresh cannot reset the clock). */
export async function advanceSection(mockId: string, userId: string, fromSec: number) {
  const m = await db.mockAttempt.findFirstOrThrow({ where: { id: mockId, userId } });
  const cfg = m.config as unknown as MockConfig;
  const st = (m.state ?? {}) as MockState;
  if (!cfg.sectionLock || (st.sec ?? 0) !== fromSec) return st; // already advanced (double click / two tabs)
  const next = (st.sec ?? 0) + 1;
  const ns: MockState = next >= cfg.sections.length ? { sec: next } : { sec: next, secEndsAt: Date.now() + (cfg.sections[next].minutes ?? 15) * 60000 };
  await db.mockAttempt.update({ where: { id: m.id }, data: { state: ns as Prisma.InputJsonValue } });
  return ns;
}

export async function submitMock(user: { id: string; settings: unknown }, mockId: string, responses: Record<string, MockResponse>) {
  const mock = await db.mockAttempt.findFirstOrThrow({ where: { id: mockId, userId: user.id } });
  if (mock.submittedAt) return mock;
  const s = settingsOf(user);
  const cfg = mock.config as unknown as MockConfig;
  const qs = await db.question.findMany({
    where: { id: { in: mock.questionIds } },
    select: { id: true, correctKey: true, examTier: true, chapter: { select: { name: true } }, subject: { select: { code: true } } },
  });
  const byId = new Map(qs.map((q) => [q.id, q]));
  const layout = sectionLayout(cfg, mock.questionIds, (id) => byId.get(id)?.subject.code);
  const tierOf = (q: { examTier: number | null }) => (mock.kind === "tier2" ? 2 : mock.kind === "tier1" ? 1 : q.examTier);

  let score = 0, max = 0;
  const sections = layout.map(({ sec, ids }) => {
    let c = 0, w = 0, u = 0, t = 0, marked = 0;
    for (const id of ids) {
      const r = responses[id];
      const q = byId.get(id)!;
      t += r?.timeMs ?? 0;
      if (r?.marked) marked++;
      if (!r?.key) u++;
      else if (r.key === q.correctKey) c++;
      else w++;
    }
    const sc = c * sec.marks - w * sec.negative;
    score += sc;
    max += ids.length * sec.marks;
    return {
      key: sec.key, name: sec.name, subject: sec.subject, total: ids.length, correct: c, wrong: w, unattempted: u, marked,
      score: sc, max: ids.length * sec.marks, negLoss: w * sec.negative, accuracy: c + w ? c / (c + w) : null, timeSec: Math.round(t / 1000),
      minutes: sec.minutes ?? null,
    };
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
    const target = q ? targetSec(s, q.subject.code, tierOf(q)) : 45;
    const timeSec = Math.round((r?.timeMs ?? 0) / 1000);
    return { id, status, timeSec, target, visits: r?.visits?.length ?? (r?.visited ? 1 : 0), marked: !!r?.marked, ego: status === "correct" && timeSec > target * 2 };
  });
  const topics = [...chapterAgg.values()].map((a) => ({ ...a, accuracy: a.c + a.w ? a.c / (a.c + a.w) : null }));
  const strong = topics.filter((t) => t.c + t.w >= 2 && (t.accuracy ?? 0) >= 0.8).map((t) => t.name);
  const weak = topics.filter((t) => t.c + t.w >= 2 && (t.accuracy ?? 1) < 0.5).map((t) => t.name);
  const slowest = [...perQuestion].sort((a, b) => b.timeSec - a.timeSec).slice(0, 5);
  const negLoss = sections.reduce((a, x) => a + x.negLoss, 0);
  const ego = perQuestion.filter((p) => p.ego);
  const egoSec = ego.reduce((a, p) => a + p.timeSec - p.target, 0);

  const next: string[] = [];
  if (negLoss >= 6) next.push(`Negative marking cost you ${negLoss} marks. Skip questions you cannot narrow to two options.`);
  if (ego.length) next.push(`${ego.length} ego-trap${ego.length > 1 ? "s" : ""}: correct, but over twice the target time (${Math.round(egoSec / 60)} min lost). Learn the shortcut and move on sooner.`);
  for (const x of sections) {
    if (x.accuracy != null && x.accuracy < 0.7) next.push(`${x.name}: ${Math.round(x.accuracy * 100)}% accuracy. Practise its weak chapters before the next mock.`);
    if (x.unattempted > x.total * 0.2) next.push(`${x.name}: ${x.unattempted} left unattempted. Work on speed in this section.`);
  }
  if (weak.length) next.push(`Weak topics in this mock: ${weak.join(", ")}.`);

  // Mock answers become real attempts: they feed revision, analytics and (when wrong) the Error Notebook, tagged with this mock.
  for (const id of mock.questionIds) {
    const r = responses[id];
    if (!r?.key) continue;
    await recordAttempt(user, { questionId: id, selectedKey: r.key, timeMs: r.timeMs, confidence: 2, guessed: false, hintUsed: false, mode: "mock", mockAttemptId: mock.id, mockTitle: mock.title });
  }

  return db.mockAttempt.update({
    where: { id: mock.id },
    data: {
      responses: responses as unknown as Prisma.InputJsonValue, submittedAt: new Date(), score, maxScore: max,
      result: { sections, topics, strong, weak, slowest, negativeLoss: negLoss, perQuestion, next, egoCount: ego.length, egoSec } as unknown as Prisma.InputJsonValue,
    },
  });
}

export type MockResult = {
  sections: { key: string; name: string; subject: string; total: number; correct: number; wrong: number; unattempted: number; marked?: number; score: number; max: number; negLoss?: number; accuracy: number | null; timeSec: number; minutes?: number | null }[];
  topics: { name: string; c: number; w: number; t: number; accuracy: number | null }[];
  strong: string[]; weak: string[];
  slowest: { id: string; timeSec: number }[];
  negativeLoss: number;
  perQuestion: { id: string; status: string; timeSec: number; target?: number; visits?: number; marked: boolean; ego?: boolean }[];
  next: string[];
  egoCount?: number; egoSec?: number;
};

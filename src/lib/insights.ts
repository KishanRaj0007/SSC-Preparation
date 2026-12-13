import "server-only";
import { settingsOf } from "./auth";
import { db } from "./db";
import { chapterStats, patternStats, userProgress } from "./stats";

export type MissionItem = {
  key: string;
  priority: number;
  title: string;
  detail: string;
  href: string;
  count?: number;
  kind: "revision" | "weak" | "pattern" | "new" | "cards" | "mock" | "speed" | "review";
};

const SUBJECT_LABEL: Record<string, string> = { MATH: "Maths", ENGLISH: "English", GA: "GA", REASONING: "Reasoning" };

/** "What should I study today?" — strictly in the priority order:
 * pending revisions → weak concepts → unmastered patterns → important unattempted → new learning. */
export async function dailyMission(user: { id: string; settings: unknown }): Promise<MissionItem[]> {
  const s = settingsOf(user);
  const [prog, patterns, chapters] = await Promise.all([
    userProgress(user.id),
    patternStats(user.id),
    chapterStats(user.id),
  ]);
  const items: MissionItem[] = [];

  if (prog.dueToday > 0) {
    const n = Math.min(prog.dueToday, s.dailyRevisionCap);
    items.push({
      key: "rev", priority: 1, kind: "revision", count: prog.dueToday,
      title: `Clear ${n} due revision${n > 1 ? "s" : ""}`,
      detail: prog.overdue ? `${prog.overdue} are overdue — oldest first.` : "Spaced reviews scheduled for today.",
      href: "/practice/start?mode=revision",
    });
  }
  const slow = await db.questionState.count({ where: { userId: user.id, needsSpeed: true, lastCorrect: true } });
  if (slow >= 10) {
    items.push({
      key: "speed", priority: 2, kind: "speed", count: slow,
      title: `Speed drill: ${Math.min(slow, 20)} correct-but-slow questions`,
      detail: "You know these — now beat the target time.", href: "/practice/start?mode=speed",
    });
  }
  const weak = patterns.filter((p) => p.attempts >= 5 && (p.accuracy ?? 1) < 0.6).sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0)).slice(0, 3);
  for (const p of weak) {
    items.push({
      key: `weak-${p.id}`, priority: 2, kind: "weak",
      title: `Fix weak pattern: ${p.name}`,
      detail: `${Math.round((p.accuracy ?? 0) * 100)}% accuracy over ${p.attempts} attempts. Re-read the approach, then 10 questions.`,
      href: `/patterns/${p.slug}`,
    });
  }
  if (prog.cardsDue + prog.theoryDue > 0) {
    items.push({
      key: "cards", priority: 3, kind: "cards", count: prog.cardsDue + prog.theoryDue,
      title: `Recall ${prog.cardsDue + prog.theoryDue} formulas / rules / facts`,
      detail: "Active recall keeps formulas and GA facts from fading.", href: "/flashcards",
    });
  }
  // unmastered, frequent patterns that have started
  const unmastered = patterns
    .filter((p) => p.total >= 8 && p.attempted > 0 && p.level.label !== "Mastered" && !weak.includes(p))
    .sort((a, b) => b.total - a.total).slice(0, 2);
  for (const p of unmastered) {
    items.push({
      key: `pat-${p.id}`, priority: 3, kind: "pattern",
      title: `Push ${p.name} towards mastery`,
      detail: `${p.attempted}/${p.total} PYQs attempted, ${p.level.label.toLowerCase()}.`,
      href: `/practice/start?mode=pattern&pattern=${p.id}&status=unattempted`,
    });
  }
  // new learning: the chapter with the most unattempted unique questions in the weakest-covered subject
  const subj = [...prog.subjects].filter((x) => x.unique > 0).sort((a, b) => a.attempted / a.unique - b.attempted / b.unique)[0];
  if (subj) {
    const ch = chapters
      .filter((c) => c.subject === subj.code && c.total > c.attempted)
      .sort((a, b) => (a.attempted ? 1 : 0) - (b.attempted ? 1 : 0) || b.total - a.total)[0];
    if (ch) {
      items.push({
        key: "new", priority: 4, kind: "new", count: s.dailyNewTarget,
        title: `New PYQs: ${s.dailyNewTarget} from ${ch.name}`,
        detail: `${SUBJECT_LABEL[subj.code]} has the lowest coverage (${subj.attempted}/${subj.unique}).`,
        href: `/practice/start?mode=chapter&chapter=${ch.id}&status=unattempted&limit=${s.dailyNewTarget}`,
      });
    }
  }
  const lastMock = await db.mockAttempt.findFirst({ where: { userId: user.id, submittedAt: { not: null } }, orderBy: { startedAt: "desc" } });
  if (!lastMock || Date.now() - lastMock.startedAt.getTime() > 7 * 864e5) {
    items.push({
      key: "mock", priority: 5, kind: "mock", title: "Take a timed mock this week",
      detail: lastMock ? "Last mock was more than 7 days ago." : "No mock taken yet — get a baseline.", href: "/mocks",
    });
  }
  return items.sort((a, b) => a.priority - b.priority);
}

export type Recommendation = { tone: "red" | "yellow" | "green" | "info"; text: string; href?: string };

/** Specific, data-backed recommendations. Every sentence cites the numbers behind it. */
export async function recommendations(userId: string): Promise<Recommendation[]> {
  const recs: Recommendation[] = [];
  const chapters = await chapterStats(userId);
  const s = await db.user.findUniqueOrThrow({ where: { id: userId } });
  const target = settingsOf(s).targetSeconds;

  // improving accuracy but slow
  for (const c of chapters.filter((c) => c.attempts >= 15)) {
    const tgt = target[c.subject as keyof typeof target] ?? 45;
    if ((c.accuracy ?? 0) >= 0.75 && (c.avgSec ?? 0) > tgt * 1.3) {
      recs.push({
        tone: "yellow",
        text: `${c.name}: accuracy is ${Math.round((c.accuracy ?? 0) * 100)}% but your average time is ${Math.round(c.avgSec ?? 0)}s vs a ${tgt}s target. Do a 15-question timed speed drill.`,
        href: `/practice/start?mode=chapter&chapter=${c.id}&status=slow&timed=1`,
      });
    } else if ((c.accuracy ?? 1) < 0.6) {
      recs.push({
        tone: "red",
        text: `${c.name}: only ${Math.round((c.accuracy ?? 0) * 100)}% correct over ${c.attempts} attempts. Revisit the theory for its weakest patterns before practising more.`,
        href: `/practice/start?mode=chapter&chapter=${c.id}&status=red`,
      });
    }
  }
  // neglected chapters
  const neglected = chapters.filter((c) => c.attempted > 0 && c.last && Date.now() - new Date(c.last).getTime() > 14 * 864e5);
  for (const c of neglected.slice(0, 3)) {
    recs.push({
      tone: "info",
      text: `${c.name} hasn't been practised for ${Math.floor((Date.now() - new Date(c.last!).getTime()) / 864e5)} days (${c.attempted}/${c.total} covered). Mix 10 of its questions into today's session.`,
      href: `/practice/start?mode=chapter&chapter=${c.id}`,
    });
  }
  // dominant error category
  const errs = await db.errorEntry.groupBy({ by: ["category"], where: { userId, createdAt: { gte: new Date(Date.now() - 30 * 864e5) } }, _count: true });
  const top = errs.sort((a, b) => b._count - a._count)[0];
  if (top && top._count >= 5) {
    const advice: Record<string, string> = {
      FORMULA_FORGOTTEN: "Run the formula recall deck daily until these stop appearing.",
      CALCULATION: "Slow down on the last step and practise calculation drills.",
      READING: "Underline what is asked (NOT / EXCEPT / incorrect) before solving.",
      CONCEPT: "Re-read the linked theory cards before the next session.",
      PATTERN_NOT_RECOGNISED: "Study pattern pages: the recognition cue is in each pattern's approach.",
      GUESSING: "Mark these as low confidence and revise their facts with flashcards.",
      FACT_NOT_KNOWN: "Turn each missed fact into a flashcard (one click from the solution).",
    };
    recs.push({
      tone: "red",
      text: `In the last 30 days your most frequent mistake type is “${top.category.replace(/_/g, " ").toLowerCase()}” (${top._count} times). ${advice[top.category] ?? "Review the Error Notebook entries for it."}`,
      href: `/errors?category=${top.category}`,
    });
  }
  const untouched = chapters.filter((c) => c.attempted === 0 && c.total >= 50).sort((a, b) => b.total - a.total).slice(0, 2);
  for (const c of untouched) {
    recs.push({ tone: "info", text: `${c.name} has ${c.total} PYQs and none attempted yet.`, href: `/practice/start?mode=chapter&chapter=${c.id}&limit=20` });
  }
  if (!recs.length) recs.push({ tone: "green", text: "No red flags in your data yet. Keep the daily mission going — recommendations sharpen as attempts accumulate." });
  return recs.slice(0, 8);
}

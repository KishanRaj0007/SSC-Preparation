import "server-only";
import { settingsOf } from "./auth";
import { db } from "./db";
import { studyDate, startOfToday } from "./questions";
import { chapterStats, patternStats, todayProgress, userProgress } from "./stats";
import { textOk } from "./text-status";

export type MissionItem = {
  key: string;
  priority: number;
  title: string;
  detail: string;
  href: string;
  count?: number;
  done: number; // live progress today
  target: number;
  kind: "revision" | "weak" | "pattern" | "new" | "cards" | "mock" | "speed" | "review" | "errors";
};

const SUBJECT_LABEL: Record<string, string> = { MATH: "Maths", ENGLISH: "English", GA: "GA", REASONING: "Reasoning", COMPUTER: "Computer" };

/**
 * Daily Mission: "what should I study today?", in strict priority order.
 *  1. Due revisions (red → yellow → rest), capped at the daily revision cap.
 *  2. Red mistakes in the Error Notebook (drill them until proven fixed).
 *  3. Speed drill when 10+ questions were right but slow / long method.
 *  4. Weak patterns: up to 3 patterns under 60% accuracy (5+ attempts).
 *  5. Recall: due flashcards and theory items.
 *  6. Frequent patterns already started but not mastered (up to 2).
 *  7. New PYQs: one item per subject with that subject's daily quota, from the chapter with the most
 *     unattempted questions (untouched chapters first).
 *  8. A timed mock if none in the last 7 days.
 * Day types from the Planner change the mix: revision day → no new PYQs or mock; mock day → mock first,
 * then revision; rest day → only due revisions and recall. Unanswerable questions are never served.
 * Every item shows live progress (done today / target) and the counters update as you work.
 */
export async function dailyMission(user: { id: string; settings: unknown }): Promise<MissionItem[]> {
  const s = settingsOf(user);
  const dayType = s.dayTypes[studyDate()] ?? "normal";
  const sod = startOfToday();
  const [prog, patterns, chapters, today, patToday, errToday, redOpen, slow] = await Promise.all([
    userProgress(user.id, s.skipUnverified),
    patternStats(user.id),
    chapterStats(user.id),
    todayProgress(user.id),
    db.$queryRaw<{ id: string; n: bigint }[]>`SELECT qp."patternId" id, count(*) n FROM "Attempt" a JOIN "QuestionPattern" qp ON qp."questionId" = a."questionId" WHERE a."userId" = ${user.id} AND a."createdAt" >= ${sod} GROUP BY 1`,
    db.$queryRaw<{ n: bigint }[]>`SELECT count(*) n FROM "Attempt" a JOIN "ErrorEntry" e ON e."questionId" = a."questionId" AND e."userId" = a."userId" WHERE a."userId" = ${user.id} AND a."createdAt" >= ${sod} AND a."attemptNo" > 1`,
    db.errorEntry.count({ where: { userId: user.id, resolved: false, severity: "red", question: { AND: textOk(s.skipUnverified), correctKey: { not: null }, textStatus: { not: "UNRESOLVED" } } } }),
    db.questionState.count({ where: { userId: user.id, needsSpeed: true, lastCorrect: true, question: textOk(s.skipUnverified) } }),
  ]);
  const pt = (id: string) => Number(patToday.find((x) => x.id === id)?.n ?? 0);
  const items: MissionItem[] = [];
  const noNew = dayType === "revision" || dayType === "rest";

  if (dayType === "mock") {
    items.push({ key: "mock", priority: 0, kind: "mock", title: "Mock day: take a full timed mock", detail: "Then analyse it and triage its mistakes in the Error Notebook.", href: "/mocks", done: Math.min(1, today.mocks), target: 1 });
  }
  const revTarget = Math.min(prog.dueToday + today.revisions, s.dailyRevisionCap);
  if (revTarget > 0) {
    items.push({
      key: "rev", priority: 1, kind: "revision", count: prog.dueToday, done: Math.min(today.revisions, revTarget), target: revTarget,
      title: `Clear ${revTarget} due revision${revTarget > 1 ? "s" : ""}`,
      detail: prog.overdue ? `${prog.overdue} overdue: red first, oldest first.` : "Spaced reviews scheduled for today.",
      href: "/practice/start?mode=revision",
    });
  }
  if (redOpen >= 5 && dayType !== "rest") {
    const t = Math.min(redOpen, 20);
    items.push({ key: "errors", priority: 2, kind: "errors", title: `Drill ${t} red mistakes`, detail: `${redOpen} red entries open. Two clean answers in a row (three for red) prove each one fixed.`, href: `/practice/start?mode=errors&eq=${encodeURIComponent("sev=red")}&limit=${t}`, done: Math.min(t, Number(errToday[0]?.n ?? 0)), target: t });
  }
  if (slow >= 10 && dayType !== "rest") {
    const t = Math.min(slow, 20);
    items.push({ key: "speed", priority: 3, kind: "speed", count: slow, title: `Speed drill: ${t} right-but-slow questions`, detail: "You know these. Now beat the target time.", href: `/practice/start?mode=speed&limit=${t}`, done: Math.min(t, today.speed), target: t });
  }
  const weak = dayType === "rest" ? [] : patterns.filter((p) => p.attempts >= 5 && (p.accuracy ?? 1) < 0.6).sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0)).slice(0, 3);
  for (const p of weak) {
    items.push({
      key: `weak-${p.id}`, priority: 4, kind: "weak", title: `Fix weak pattern: ${p.name}`, done: Math.min(10, pt(p.id)), target: 10,
      detail: `${Math.round((p.accuracy ?? 0) * 100)}% accuracy over ${p.attempts} attempts. Read the approach, then 10 questions.`,
      href: `/patterns/${p.slug}`,
    });
  }
  const recallTarget = prog.cardsDue + prog.theoryDue + today.recall;
  if (recallTarget > 0) {
    items.push({ key: "cards", priority: 5, kind: "cards", count: prog.cardsDue + prog.theoryDue, title: `Recall ${recallTarget} formulas / rules / facts`, detail: "Active recall keeps formulas and GA facts from fading.", href: "/revision/sweep", done: Math.min(today.recall, recallTarget), target: recallTarget });
  }
  if (!noNew) {
    const unmastered = patterns.filter((p) => p.total >= 8 && p.attempted > 0 && p.level.label !== "Mastered" && !weak.includes(p)).sort((a, b) => b.total - a.total).slice(0, 2);
    for (const p of unmastered) {
      items.push({ key: `pat-${p.id}`, priority: 6, kind: "pattern", title: `Push ${p.name} towards mastery`, detail: `${p.attempted}/${p.total} PYQs attempted, ${p.level.label.toLowerCase()}.`, href: `/practice/start?mode=pattern&pattern=${p.id}&status=unattempted&limit=10`, done: Math.min(10, pt(p.id)), target: 10 });
    }
    for (const subj of prog.subjects) {
      const quota = s.quotas[subj.code as keyof typeof s.quotas] ?? 0;
      if (!quota || subj.unique === 0) continue;
      const ch = chapters.filter((c) => c.subject === subj.code && c.total > c.attempted).sort((a, b) => (a.attempted ? 1 : 0) - (b.attempted ? 1 : 0) || (b.total - b.attempted) - (a.total - a.attempted))[0];
      if (!ch) continue;
      items.push({
        key: `new-${subj.code}`, priority: 7, kind: "new", count: quota, done: Math.min(quota, today.newBySubject[subj.code] ?? 0), target: quota,
        title: `${quota} new ${SUBJECT_LABEL[subj.code]} PYQs: ${ch.name}`,
        detail: `${subj.attempted}/${subj.unique} ${SUBJECT_LABEL[subj.code]} questions done so far. Any new ${SUBJECT_LABEL[subj.code]} question counts.`,
        href: `/practice/start?mode=chapter&chapter=${ch.id}&status=unattempted&limit=${quota}`,
      });
    }
    const lastMock = await db.mockAttempt.findFirst({ where: { userId: user.id, submittedAt: { not: null } }, orderBy: { startedAt: "desc" } });
    if (dayType !== "mock" && (!lastMock || Date.now() - lastMock.startedAt.getTime() > 7 * 864e5)) {
      items.push({ key: "mock", priority: 8, kind: "mock", title: "Take a timed mock this week", detail: lastMock ? "Last mock was more than 7 days ago." : "No mock taken yet: get a baseline.", href: "/mocks", done: Math.min(1, today.mocks), target: 1 });
    }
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
    recs.push({ tone: "info", text: `${c.name} has ${c.total} PYQs and none attempted yet.`, href: `/practice/start?mode=chapter&chapter=${c.id}` });
  }
  if (!recs.length) recs.push({ tone: "green", text: "No red flags in your data yet. Keep the daily mission going — recommendations sharpen as attempts accumulate." });
  return recs.slice(0, 8);
}

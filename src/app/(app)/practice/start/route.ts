import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { apiUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorWhere } from "@/lib/error-query";
import { countFor, COUNT_TABS, MAX_SET, parseCount } from "@/lib/set-size";
import { textOk } from "@/lib/text-status";
import { buildWhere, endOfToday, filterQuery, LEAST_REVISED, parseFilter, startOfToday, usableWhere } from "@/lib/questions";

const SUBJ: Record<string, string> = { MATH: "Maths", REASONING: "Reasoning", ENGLISH: "English", GA: "GS", COMPUTER: "Computer" };

/**
 * GET /practice/start?mode=…&filters… → creates a practice session and opens the player.
 * Modes: single · revision · speed · weak · errors · custom/mixed/chapter/pattern/paper (filtered sets).
 * upsolve: the problems marked by hand, least revised first unless another order is chosen.
 * bonus: problems older than the Goal Tracker's years · goal: one chapter of the Goal Tracker (`track`). Newest first unless another order is chosen.
 * How many: `limit` (empty or "all" = every match, up to MAX_SET); without it, the number the user last used.
 * `go` holds the rest of the query when a button shares the tab's number box (see SetSizeBar).
 * Unanswerable questions (unresolved text, no answer key) are never included unless a verification filter asks for them.
 */
export async function GET(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.redirect(new URL("/login", req.url));
  const given = req.nextUrl.searchParams;
  const sp = new URLSearchParams(given.get("go") ?? given);
  if (given.has("go")) for (const k of ["limit", "tab"]) if (given.has(k)) sp.set(k, given.get(k)!);
  const mode = sp.get("mode") ?? "mixed";
  const rawLimit = sp.get("limit");
  const saved = settingsOf(user);
  const usual = mode === "revision" ? MAX_SET : (mode === "speed" ? countFor(saved, "speed", 20) : countFor(saved, "practice", 25)) ?? MAX_SET;
  const limit = parseCount(rawLimit, usual);
  const offset = Math.max(0, Number(sp.get("offset") ?? 0) || 0);
  // a "next batch" excludes everything already served in the chain, so it must not also skip by offset
  const skip = sp.get("after") ? 0 : offset;
  const skipText = saved.skipUnverified; // "Hide unverified questions", for every mode but a single chosen question
  const f = { ...parseFilter(sp), skipUnverified: skipText };
  if (mode === "upsolve") f.upsolve = true;
  if (mode === "bonus") f.bonus = true;
  let ids: string[] = [];
  let title = "Practice";
  let total = 0;

  if (mode === "single" && sp.get("q")) {
    ids = [sp.get("q")!];
    title = "Single question";
  } else if (mode === "revision") {
    // scope: all due (default) · overdue only · today only (excludes overdue) · ahead (pull upcoming reviews into today)
    const scope = sp.get("scope") ?? "due";
    const sev = sp.get("sev") ?? "all"; // red · ry (red + yellow) · all
    const dueWhere: Prisma.QuestionStateWhereInput =
      scope === "overdue" ? { dueAt: { lt: startOfToday() } }
      : scope === "today" ? { dueAt: { gte: startOfToday(), lte: endOfToday() } }
      : scope === "ahead" ? { dueAt: { gt: endOfToday(), lte: new Date(endOfToday().getTime() + 14 * 864e5) } }
      : { dueAt: { lte: endOfToday() } };
    const where: Prisma.QuestionStateWhereInput = {
      userId: user.id, suspended: false, retiredAt: null, ...dueWhere,
      ...(sev === "red" ? { color: "red" } : sev === "ry" ? { color: { in: ["red", "yellow"] } } : {}),
      question: { AND: textOk(skipText), textStatus: { not: "UNRESOLVED" }, correctKey: { not: null }, ...(f.subjects?.length ? { subject: { code: { in: f.subjects } } } : {}), ...(f.chapterIds?.length ? { chapterId: { in: f.chapterIds } } : {}) },
    };
    const due = await db.questionState.findMany({ where, orderBy: [{ dueAt: "asc" }], select: { questionId: true, color: true } });
    total = due.length;
    const rank = { red: 0, yellow: 1, green: 2, none: 3 } as Record<string, number>;
    // pull-ahead keeps the soonest first; otherwise red → yellow → rest, oldest first within each
    ids = (scope === "ahead" ? due : due.sort((a, b) => (rank[a.color] ?? 3) - (rank[b.color] ?? 3))).map((d) => d.questionId).slice(0, limit);
    const topics = f.chapterIds?.length ? await db.chapter.findMany({ where: { id: { in: f.chapterIds } }, select: { name: true } }) : [];
    const bits = [sev === "red" ? "red only" : sev === "ry" ? "red + yellow" : "", scope === "overdue" ? "overdue" : scope === "today" ? "due today" : scope === "ahead" ? "pulled ahead" : "", f.subjects?.map((x) => SUBJ[x]).join(" + ") ?? "", topics.length > 3 ? `${topics.length} topics` : topics.map((c) => c.name).join(" + ")].filter(Boolean);
    title = `Revision${bits.length ? ` — ${bits.join(" · ")}` : ""} (${ids.length} of ${total})`;
  } else if (mode === "errors" && sp.has("eq")) {
    // exactly what the Error Notebook filter shows (red first, most-missed first)
    const esp: Record<string, string[]> = {};
    for (const [k, v] of new URLSearchParams(sp.get("eq") ?? "")) (esp[k] ??= []).push(v);
    const w = errorWhere(user.id, esp, skipText);
    const rows = await db.errorEntry.findMany({
      where: { ...w, question: { ...(w.question as object), textStatus: { not: "UNRESOLVED" }, correctKey: { not: null } } },
      orderBy: [{ severity: "asc" }, { wrongCount: "desc" }, { updatedAt: "desc" }], take: limit, select: { questionId: true },
    });
    ids = rows.map((r) => r.questionId);
    title = `Error drill (${ids.length})`;
  } else if (mode === "speed") {
    const slow = await db.questionState.findMany({
      where: { userId: user.id, needsSpeed: true, lastCorrect: true, question: { AND: textOk(skipText), ...(f.subjects?.length ? { subject: { code: { in: f.subjects } } } : {}) } },
      orderBy: { avgTimeMs: "desc" }, take: limit, select: { questionId: true },
    });
    ids = slow.map((s) => s.questionId);
    title = "Speed drill (correct but slow / long method)";
  } else if (mode === "weak") {
    const weak = await db.questionState.findMany({
      where: { userId: user.id, color: { in: ["red", "yellow"] }, question: { AND: textOk(skipText), ...(f.subjects?.length ? { subject: { code: { in: f.subjects } } } : {}) } },
      orderBy: [{ color: "asc" }, { lapses: "desc" }], take: limit, select: { questionId: true },
    });
    ids = weak.map((s) => s.questionId);
    title = "Weak-question practice";
  } else {
    const allowUnusable = f.upsolve || f.verification === "unresolved" || f.verification === "answer_missing";
    if (mode === "errors" && !f.status) f.status = "errors";
    const after = sp.get("after");
    if (after) {
      const prev = await db.practiceSession.findFirst({ where: { id: after, userId: user.id }, select: { questionIds: true, filters: true } });
      const chain = ((prev?.filters as { excludeIds?: string[] } | null)?.excludeIds ?? []).concat(prev?.questionIds ?? []);
      f.excludeIds = chain;
    }
    const where: Prisma.QuestionWhereInput = { AND: [await buildWhere(user.id, f), usableWhere(allowUnusable)] };
    const sort = sp.get("sort") ?? (mode === "upsolve" ? "least" : mode === "bonus" || mode === "goal" ? "newest" : sp.get("order") === "random" || mode === "mixed" ? "random" : mode === "paper" ? "paper" : "sequential");
    total = await db.question.count({ where });
    if (sort === "random") {
      const rows = await db.question.findMany({ where, select: { id: true }, take: 8000 });
      ids = rows.map((r) => r.id);
      for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
      ids = ids.slice(0, limit);
    } else if (sort === "least" && f.upsolve) {
      ids = (await db.questionState.findMany({ where: { userId: user.id, inBank: true, question: where }, orderBy: LEAST_REVISED, skip, take: limit, select: { questionId: true } })).map((s) => s.questionId);
    } else if ((sort === "slowest" || sort === "missed") && f.status !== "unattempted") { // untried problems have no time or misses: newest first instead
      const st = await db.questionState.findMany({
        where: { userId: user.id, attempts: { gt: 0 }, question: where },
        orderBy: sort === "slowest" ? [{ avgTimeMs: "desc" }] : [{ wrong: "desc" }, { lapses: "desc" }],
        skip, take: limit, select: { questionId: true },
      });
      ids = st.map((s) => s.questionId);
      total = await db.questionState.count({ where: { userId: user.id, attempts: { gt: 0 }, question: where } });
    } else {
      const orderBy: Prisma.QuestionOrderByWithRelationInput[] =
        ["newest", "slowest", "missed"].includes(sort) ? [{ examDate: { sort: "desc", nulls: "last" } }, { examYear: { sort: "desc", nulls: "last" } }, { bookNumber: "asc" }]
        : sort === "paper" ? [{ subject: { order: "asc" } }, { bookNumber: "asc" }, { code: "asc" }]
        : [{ subject: { order: "asc" } }, { chapter: { order: "asc" } }, { sourceSection: "asc" }, { bookNumber: "asc" }, { code: "asc" }];
      const rows = await db.question.findMany({ where, select: { id: true }, orderBy, skip, take: limit });
      ids = rows.map((r) => r.id);
    }
    if (f.upsolve) title = "Up-solve";
    else if (mode === "bonus") title = "Bonus problems";
    else if (f.goalChapter) title = (await db.chapter.findUnique({ where: { id: f.goalChapter }, select: { name: true } }))?.name ?? "Goal Tracker";
    else if (f.paper) title = `${f.paper}${f.subject ? ` · ${SUBJ[f.subject]}` : ""}`;
    else if (f.patternIds?.length) title = `Pattern: ${(await db.pattern.findMany({ where: { id: { in: f.patternIds } }, select: { name: true } })).map((p) => p.name).join(" + ")}`;
    else if (f.chapterIds?.length) title = `${(await db.chapter.findMany({ where: { id: { in: f.chapterIds } }, select: { name: true } })).map((c) => c.name).join(" + ")}`;
    else if (mode === "errors") title = "Error drill";
    else if (f.bookmarkTag) title = `Bookmarks: ${f.bookmarkTag}`;
    else title = mode === "mixed" ? "Mixed practice" : "Custom practice";
    if (f.subjects?.length && !f.paper) title += ` · ${f.subjects.map((x) => SUBJ[x]).join(" + ")}`;
    if (f.tiers?.length === 1 && f.tiers[0] > 0 && !f.paper) title += ` · Tier-${f.tiers[0] === 2 ? "II" : "I"}`;
    if (total > ids.length) title += ` (batch ${Math.floor(offset / Math.max(1, limit)) + 1})`;
  }
  if (!ids.length) {
    const u = new URL(sp.get("back") || "/practice", req.url);
    if (mode === "goal") for (const [k, v] of filterQuery(sp, ["mode", "goal", "track", "back", "offset", "after"])) u.searchParams.append(k, v); // keep the choices
    u.searchParams.set("empty", mode);
    return NextResponse.redirect(u);
  }
  // remember the typed number for this tab
  const tab = sp.get("tab");
  if (tab && COUNT_TABS.includes(tab) && rawLimit !== null) {
    const n = rawLimit === "" || rawLimit === "all" ? null : limit;
    if (saved.counts?.[tab] !== n) await db.user.update({ where: { id: user.id }, data: { settings: { ...((user.settings ?? {}) as object), counts: { ...saved.counts, [tab]: n } } } });
  }
  sp.set("limit", String(limit)); // so that "Next batch" keeps this size
  const query = filterQuery(sp, ["offset", "after", "tab"]).toString();
  const s = await db.practiceSession.create({
    data: {
      userId: user.id, mode, title, questionIds: ids, timed: sp.get("timed") === "1",
      filters: { query, limit, offset, total, sort: sp.get("sort") ?? null, hardcap: sp.get("hardcap") ?? null, silent: sp.get("silent") === "1", excludeIds: f.excludeIds ?? [] },
    },
  });
  return NextResponse.redirect(new URL(`/practice/${s.id}`, req.url));
}

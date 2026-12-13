import { NextRequest, NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { buildWhere, endOfToday, parseFilter } from "@/lib/questions";

/** GET /practice/start?mode=…&filters… → creates a practice session and opens the player. */
export async function GET(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.redirect(new URL("/login", req.url));
  const sp = Object.fromEntries(req.nextUrl.searchParams);
  const mode = sp.mode ?? "mixed";
  const limit = Math.min(Number(sp.limit ?? (mode === "revision" ? 200 : 25)) || 25, 500);
  const f = parseFilter(sp);
  let ids: string[] = [];
  let title = "Practice";

  if (mode === "single" && sp.q) {
    ids = [sp.q];
    title = "Single question";
  } else if (mode === "revision") {
    const due = await db.questionState.findMany({
      where: { userId: user.id, suspended: false, dueAt: { lte: endOfToday() }, ...(f.subject ? { question: { subject: { code: f.subject } } } : {}) },
      orderBy: [{ dueAt: "asc" }],
      take: limit,
      select: { questionId: true, color: true },
    });
    // red first, then yellow, then the rest — oldest due first inside each group
    const rank = { red: 0, yellow: 1, green: 2, none: 3 } as Record<string, number>;
    ids = due.sort((a, b) => (rank[a.color] ?? 3) - (rank[b.color] ?? 3)).map((d) => d.questionId);
    title = "Revision — due today";
  } else if (mode === "speed") {
    const slow = await db.questionState.findMany({
      where: { userId: user.id, needsSpeed: true, lastCorrect: true }, orderBy: { avgTimeMs: "desc" }, take: Math.min(limit, 20), select: { questionId: true },
    });
    ids = slow.map((s) => s.questionId);
    title = "Speed drill";
  } else if (mode === "weak") {
    const weak = await db.questionState.findMany({
      where: { userId: user.id, color: { in: ["red", "yellow"] }, ...(f.subject ? { question: { subject: { code: f.subject } } } : {}) },
      orderBy: [{ color: "asc" }, { lapses: "desc" }], take: limit, select: { questionId: true },
    });
    ids = weak.map((s) => s.questionId);
    title = "Weak-question practice";
  } else {
    // questions whose passage/figure is missing in the source can't be answered: keep them out unless explicitly asked for
    const where = { AND: [await buildWhere(user.id, f), f.verification === "unresolved" ? {} : { textStatus: { not: "UNRESOLVED" as const } }] };
    const order = sp.order === "random" || mode === "mixed" ? "random" : mode === "paper" ? "paper" : "book";
    const rows = await db.question.findMany({
      where, select: { id: true }, take: order === "random" ? Math.min(5000, limit * 40) : limit,
      orderBy: order === "book" ? [{ chapterId: "asc" }, { sourceSection: "asc" }, { bookNumber: "asc" }]
        : order === "paper" ? [{ subject: { order: "asc" } }, { bookNumber: "asc" }, { code: "asc" }] : undefined,
    });
    ids = rows.map((r) => r.id);
    if (order === "random") {
      for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    }
    ids = ids.slice(0, limit);
    if (f.paper) title = `${f.paper}${f.subject ? ` · ${{ MATH: "Quant", REASONING: "Reasoning", ENGLISH: "English", GA: "GA" }[f.subject]}` : ""}`;
    else if (f.patternId) title = `Pattern: ${(await db.pattern.findUnique({ where: { id: f.patternId } }))?.name ?? ""}`;
    else if (f.chapterId) title = `Chapter: ${(await db.chapter.findUnique({ where: { id: f.chapterId } }))?.name ?? ""}`;
    else title = mode === "mixed" ? "Mixed practice" : "Custom practice";
  }
  if (!ids.length) {
    const u = new URL("/practice", req.url);
    u.searchParams.set("empty", mode);
    return NextResponse.redirect(u);
  }
  const s = await db.practiceSession.create({
    data: { userId: user.id, mode, title, filters: sp, questionIds: ids, timed: sp.timed === "1" },
  });
  return NextResponse.redirect(new URL(`/practice/${s.id}`, req.url));
}

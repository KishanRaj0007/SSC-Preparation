import { NextRequest, NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { sessionProgress } from "@/lib/practice-progress";

/** The answers saved so far in a set. The player asks for them on opening, because the browser's back and
 *  forward buttons can show a copy of the page from before those answers were given. */
export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const { id } = await params;
  const s = await db.practiceSession.findFirst({ where: { id, userId: user.id } });
  if (!s) return NextResponse.json({ error: "session not found" }, { status: 404 });
  return NextResponse.json({ ...(await sessionProgress(user.id, s)), position: s.position }, { headers: { "Cache-Control": "no-store" } });
}

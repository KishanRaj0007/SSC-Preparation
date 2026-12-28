import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { BOOK_FILE, type BookSubject } from "@/lib/goal-books";

/** Opens a theory book (kept in exports/ on this PC) for a signed-in user. Add #page=12 to open it at a page. */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ subject: string }> }) {
  if (!(await apiUser())) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const { subject } = await ctx.params;
  const file = Object.hasOwn(BOOK_FILE, subject) ? BOOK_FILE[subject as BookSubject] : null;
  if (!file) return NextResponse.json({ error: "not found" }, { status: 404 });
  try {
    const pdf = await readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), "exports", file));
    return new NextResponse(new Uint8Array(pdf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${file}"`, "Cache-Control": "private, max-age=3600" } });
  } catch {
    return new NextResponse(`The book ${file} is not in the exports folder of this computer.`, { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
}

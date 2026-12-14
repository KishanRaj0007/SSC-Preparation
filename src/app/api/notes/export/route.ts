import { NextRequest } from "next/server";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { noteWhere } from "@/lib/notes";

const SUBJ: Record<string, string> = { MATH: "Maths", REASONING: "Reasoning", ENGLISH: "English", GA: "GA", COMPUTER: "Computer" };

/** Notes booklet as Markdown (grouped by subject and topic). Image links point to this app and need you signed in. */
export async function GET(req: NextRequest) {
  const user = await apiUser();
  if (!user) return new Response("unauthorised", { status: 401 });
  const sp = Object.fromEntries(req.nextUrl.searchParams);
  const notes = await db.note.findMany({ where: noteWhere(user.id, sp), take: 5000, orderBy: [{ subject: "asc" }, { chapter: { order: "asc" } }, { createdAt: "asc" }], include: { chapter: { select: { name: true } } } });
  const out = ["# My notes", "", `_Exported ${new Date().toISOString().slice(0, 10)} from CGL Prep OS_`, ""];
  let cur = "";
  for (const n of notes) {
    const k = `${n.subject ? SUBJ[n.subject] : "No subject"} · ${n.chapter?.name ?? "No topic"}`;
    if (k !== cur) { out.push(`## ${k}`, ""); cur = k; }
    if (n.title) out.push(`### ${n.title}`, "");
    out.push(n.body.trim(), "");
    if (n.tags.length) out.push(n.tags.map((t) => `#${t}`).join(" "), "");
  }
  return new Response(out.join("\n"), { headers: { "content-type": "text/markdown; charset=utf-8", "content-disposition": `attachment; filename="notes-${new Date().toISOString().slice(0, 10)}.md"` } });
}

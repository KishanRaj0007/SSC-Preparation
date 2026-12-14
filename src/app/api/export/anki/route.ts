import { NextRequest } from "next/server";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { plain } from "@/lib/plain";

const clean = (s: string | null | undefined) => (s ?? "").replace(/\r?\n/g, "<br>").replace(/\t/g, " ");
const csvCell = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const tag = (s: string) => s.trim().replace(/\s+/g, "_");

/**
 * Anki export. TSV (default) includes Anki's header lines so File → Import maps Front / Back / Tags automatically.
 *   what = flashcards | errors | theory, format = tsv | csv
 * Images are not embedded (Anki cannot fetch them from this app); image cards get an [image] marker.
 */
export async function GET(req: NextRequest) {
  const user = await apiUser();
  if (!user) return new Response("unauthorised", { status: 401 });
  const what = req.nextUrl.searchParams.get("what") ?? "flashcards";
  const format = req.nextUrl.searchParams.get("format") === "csv" ? "csv" : "tsv";
  let rows: [string, string, string][] = [];
  if (what === "errors") {
    const errs = await db.errorEntry.findMany({ where: { userId: user.id, resolved: false }, include: { question: { select: { code: true, text: true, options: true, correctKey: true, solution: true, subject: { select: { code: true } } } } } });
    rows = errs.map((e) => {
      const opts = (e.question.options as { key: string; text: string }[]).map((o) => `(${o.key}) ${plain(o.text)}`).join("<br>");
      const right = (e.question.options as { key: string; text: string }[]).find((o) => o.key === e.question.correctKey);
      return [
        `${clean(plain(e.question.text))}<br><br>${opts}`,
        `Answer: (${e.question.correctKey ?? "?"}) ${clean(plain(right?.text ?? ""))}${e.remember ? `<br><br><b>Fix:</b> ${clean(e.remember)}` : ""}${e.trap ? `<br><b>Trap:</b> ${clean(e.trap)}` : ""}`,
        `cgl ${e.question.subject.code.toLowerCase()} error ${e.severity} ${tag(e.category.toLowerCase())}`,
      ];
    });
  } else if (what === "theory") {
    const items = await db.theoryItem.findMany({ include: { subject: { select: { code: true } }, chapter: { select: { name: true } } } });
    rows = items.map((t) => [clean(t.recallPrompt || t.title), clean(t.body) + (t.example ? `<br><br><i>${clean(t.example)}</i>` : ""), `cgl ${t.subject.code.toLowerCase()} ${t.kind.toLowerCase()}${t.chapter ? ` ${tag(t.chapter.name)}` : ""}${t.verified ? "" : " unverified"}`]);
  } else {
    const deck = req.nextUrl.searchParams.get("deck");
    const cards = await db.flashcard.findMany({ where: { userId: user.id, ...(deck ? { deck } : {}) }, orderBy: { createdAt: "asc" } });
    rows = cards.map((c) => [clean(c.front) + (c.imageKey ? " [image]" : ""), clean(c.back), `cgl ${tag(c.deck)}${c.subject ? ` ${c.subject.toLowerCase()}` : ""}`]);
  }
  const body = format === "tsv"
    ? ["#separator:tab", "#html:true", "#tags column:3", ...rows.map((r) => r.join("\t"))].join("\n")
    : "﻿" + ["Front,Back,Tags", ...rows.map((r) => r.map(csvCell).join(","))].join("\r\n");
  return new Response(body, { headers: { "content-type": format === "tsv" ? "text/tab-separated-values; charset=utf-8" : "text/csv; charset=utf-8", "content-disposition": `attachment; filename="anki-${what}.${format === "tsv" ? "txt" : "csv"}"` } });
}

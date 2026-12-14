import "server-only";
import { Prisma, TheoryKind } from "@prisma/client";
import { db } from "./db";

export const SHEET_KINDS: TheoryKind[] = ["FORMULA", "RULE", "SHORTCUT", "EXCEPTION", "MISTAKE", "CONFUSABLE", "FACT", "CONCEPT", "VOCAB", "CUSTOM"];

/** Theory items for a formula / rule sheet, grouped by chapter. Default kinds: formula, rule, shortcut, exception. */
export async function sheetData(sp: { subject?: string; chapter?: string; kinds?: string[]; verified?: string }) {
  const kinds = (sp.kinds?.length ? sp.kinds : ["FORMULA", "RULE", "SHORTCUT", "EXCEPTION"]).filter((k): k is TheoryKind => SHEET_KINDS.includes(k as TheoryKind));
  const where: Prisma.TheoryItemWhereInput = {
    kind: { in: kinds },
    ...(sp.subject ? { subject: { code: sp.subject as never } } : {}),
    ...(sp.chapter ? { chapterId: sp.chapter } : {}),
    ...(sp.verified === "1" ? { verified: true } : {}),
  };
  const items = await db.theoryItem.findMany({
    where, orderBy: [{ subject: { order: "asc" } }, { chapter: { order: "asc" } }, { kind: "asc" }, { title: "asc" }],
    select: { id: true, title: true, body: true, example: true, kind: true, customKind: true, verified: true, subject: { select: { code: true, name: true } }, chapter: { select: { id: true, name: true } } },
  });
  const groups = new Map<string, { title: string; items: typeof items }>();
  for (const t of items) {
    const key = `${t.subject.code}|${t.chapter?.id ?? "-"}`;
    const g = groups.get(key) ?? { title: `${t.subject.name}${t.chapter ? ` · ${t.chapter.name}` : " · General"}`, items: [] };
    g.items.push(t);
    groups.set(key, g);
  }
  return { kinds, groups: [...groups.values()], count: items.length };
}

export function sheetMarkdown(title: string, groups: Awaited<ReturnType<typeof sheetData>>["groups"]) {
  const out = [`# ${title}`, "", `_Generated ${new Date().toISOString().slice(0, 10)} from CGL Prep OS. Items marked (unverified) still need checking against a standard text._`, ""];
  for (const g of groups) {
    out.push(`## ${g.title}`, "");
    for (const t of g.items) {
      out.push(`### ${t.title}${t.verified ? "" : " (unverified)"}`, "", `*${t.kind === "CUSTOM" ? t.customKind ?? "custom" : t.kind.toLowerCase()}*`, "", t.body.trim(), "");
      if (t.example?.trim()) out.push("**Example**", "", t.example.trim(), "");
    }
  }
  return out.join("\n");
}

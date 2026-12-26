import "server-only";
import { ErrorCategory, Prisma, SubjectCode } from "@prisma/client";
import { textOk } from "./text-status";

export type ESP = Record<string, string | string[] | undefined>;
const arr = (v: string | string[] | undefined) => ([] as string[]).concat(v ?? []).flatMap((x) => x.split(",")).filter(Boolean);

/** Error Notebook filters, shared by the page, bulk actions and exports. */
export function errorWhere(userId: string, sp: ESP, skipUnverified = false): Prisma.ErrorEntryWhereInput {
  const subjects = arr(sp.subject) as SubjectCode[];
  const chapters = arr(sp.chapter);
  const patterns = arr(sp.pattern);
  const sev = arr(sp.sev);
  const cat = arr(sp.category).filter((c) => c in ErrorCategory) as ErrorCategory[];
  const status = (sp.status as string) ?? "open";
  const repeat = Number(sp.repeat ?? 0) || 0;
  return {
    userId,
    ...(status === "open" ? { resolved: false } : status === "resolved" ? { resolved: true } : {}),
    ...(sev.length ? { severity: { in: sev } } : {}),
    ...(cat.length ? { category: { in: cat } } : {}),
    ...(sp.untagged === "1" ? { category: "UNTAGGED" } : {}),
    ...(repeat ? { wrongCount: { gte: repeat } } : {}),
    ...(sp.origin ? { origin: String(sp.origin) } : {}),
    ...(sp.mock ? { mockAttemptId: String(sp.mock) } : {}),
    ...(sp.relapsed === "1" ? { relapsed: true } : {}),
    ...(sp.qid ? { questionId: String(sp.qid) } : {}),
    question: {
      AND: textOk(skipUnverified),
      ...(subjects.length ? { subject: { code: { in: subjects } } } : {}),
      ...(chapters.length ? { chapterId: { in: chapters } } : {}),
      ...(patterns.length ? { patterns: { some: { patternId: { in: patterns } } } } : {}),
    },
  };
}

export function errorQuery(sp: ESP, drop: string[] = []) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) if (!drop.includes(k)) for (const x of ([] as string[]).concat(v ?? [])) if (x) q.append(k, x);
  return q.toString();
}

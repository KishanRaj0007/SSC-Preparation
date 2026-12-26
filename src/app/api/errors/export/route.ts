import { NextRequest, NextResponse } from "next/server";
import { apiUser, settingsOf } from "@/lib/auth";
import { ERROR_LABEL } from "@/lib/constants";
import { db } from "@/lib/db";
import { errorWhere } from "@/lib/error-query";
import { plain } from "@/lib/plain";

const csv = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;

/** CSV export of the filtered Error Notebook (opens in Excel / Google Sheets). */
export async function GET(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const sp: Record<string, string[]> = {};
  for (const [k, v] of req.nextUrl.searchParams) (sp[k] ??= []).push(v);
  const rows = await db.errorEntry.findMany({ where: errorWhere(user.id, sp, settingsOf(user).skipUnverified), orderBy: { createdAt: "desc" }, take: 5000, include: { question: { select: { code: true, text: true, options: true, correctKey: true, examName: true, subject: { select: { name: true } }, chapter: { select: { name: true } } } } } });
  const head = ["code", "subject", "chapter", "severity", "reason", "times_missed", "resolved", "relapsed", "origin", "mock", "my_answer", "correct_answer", "my_fix", "trap", "question", "exam", "added"];
  const lines = rows.map((e) => {
    const opts = e.question.options as { key: string; text: string }[];
    return [e.question.code, e.question.subject.name, e.question.chapter?.name, e.severity, ERROR_LABEL[e.category], e.wrongCount, e.resolved, e.relapsed, e.origin, e.mockTitle,
      e.lastWrongKey, `${e.question.correctKey ?? ""} ${plain(opts.find((o) => o.key === e.question.correctKey)?.text)}`, e.remember, e.trap, plain(e.question.text), e.question.examName, e.createdAt.toISOString().slice(0, 10)].map(csv).join(",");
  });
  return new NextResponse("﻿" + [head.join(","), ...lines].join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="error-notebook-${new Date().toISOString().slice(0, 10)}.csv"` },
  });
}

import { chapterIntegrity, periodCompare, subjectTable } from "@/lib/analytics";
import { requireUser, settingsOf } from "@/lib/auth";

const esc = (v: unknown) => {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Analytics summary as CSV (opens in Excel / Google Sheets). */
export async function GET() {
  const user = await requireUser();
  const s = settingsOf(user);
  const [subj, chapters, cmp] = await Promise.all([subjectTable(user.id, s), chapterIntegrity(user.id), periodCompare(user.id)]);
  const rows: unknown[][] = [];
  rows.push(["SUBJECTS"], ["Subject", "Graded", "Accuracy %", "Avg sec correct", "Avg sec wrong", "Target sec", "Ego traps", "Ego minutes", "Net/Q Tier-I", "Net/Q Tier-II", "Tier-I section", "Tier-II section"]);
  for (const x of subj) rows.push([x.code, x.attempts, x.accuracy == null ? "" : Math.round(x.accuracy * 100), x.secCorrect?.toFixed(0), x.secWrong?.toFixed(0), x.target, x.ego, x.egoMin, x.netT1?.toFixed(2), x.netT2?.toFixed(2), x.t1Score, x.t2Score]);
  rows.push([], ["LAST 14 DAYS VS PREVIOUS 14"], ["Metric", "Last 14", "Previous 14"]);
  for (const k of ["attempts", "newPyqs", "accuracy", "avgSec", "hours", "resolved", "mocks", "mockPct"] as const) rows.push([k, cmp.cur[k], cmp.prev[k]]);
  rows.push([], ["CHAPTERS"], ["Subject", "Chapter", "Unique", "Verified", "Usable", "Attempted", "Mastered", "Graded attempts", "Accuracy %", "Avg sec", "Flags"]);
  for (const c of chapters) rows.push([c.subject, c.name, c.total, c.verified, c.usable, c.attempted, c.mastered, c.attempts, c.accuracy == null ? "" : Math.round(c.accuracy * 100), c.avgSec?.toFixed(0), c.flags.join("; ")]);
  const csv = "﻿" + rows.map((r) => r.map(esc).join(",")).join("\r\n");
  return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="analytics-${new Date().toISOString().slice(0, 10)}.csv"` } });
}

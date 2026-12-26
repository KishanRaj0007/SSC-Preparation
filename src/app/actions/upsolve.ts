"use server";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

/** Takes a problem out of Up-solve, or puts it back (the Undo on the same page). The revision schedule is not touched. */
export async function setUpsolve(fd: FormData) {
  const u = await requireUser();
  const questionId = String(fd.get("id"));
  const on = fd.get("on") === "1";
  await db.questionState.updateMany({ where: { userId: u.id, questionId }, data: { inBank: on } });
  const q = new URLSearchParams(String(fd.get("query") ?? ""));
  if (!on) q.set("removed", questionId);
  redirect(`/upsolve?${q}#list`);
}

"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { HAND_STEPS } from "@/lib/goal";
import { studyDate } from "@/lib/questions";

/** Ticks one of the hand-marked steps of the daily method for the current study day, or takes the tick back. */
export async function tickStep(fd: FormData) {
  const u = await requireUser();
  const step = HAND_STEPS.find((k) => k === fd.get("step"));
  if (!step) return;
  const tick = JSON.stringify({ [step]: fd.get("on") === "1" });
  // merged in one statement, so two quick ticks cannot undo each other
  await db.$executeRaw`
    INSERT INTO "GoalDay" ("userId", day, plan) VALUES (${u.id}, ${studyDate()}::date, jsonb_build_object('ticks', ${tick}::jsonb))
    ON CONFLICT ("userId", day) DO UPDATE SET plan = "GoalDay".plan || jsonb_build_object('ticks', coalesce("GoalDay".plan->'ticks', '{}'::jsonb) || ${tick}::jsonb)`;
  revalidatePath("/goal");
}

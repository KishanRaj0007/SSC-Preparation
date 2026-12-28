import { redirect } from "next/navigation";
import { GOAL_SUBJECTS } from "@/lib/goal";

/** The patterns are listed in the Goal Tracker now; old links still work. A single pattern keeps its own page. */
export default async function PatternsPage({ searchParams }: { searchParams: Promise<{ subject?: string }> }) {
  const { subject } = await searchParams;
  redirect(GOAL_SUBJECTS.some((s) => s === subject) ? `/goal?s=${subject}#${subject}` : "/goal#chapters");
}

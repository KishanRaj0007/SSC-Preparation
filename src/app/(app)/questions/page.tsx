import { redirect } from "next/navigation";
import { filterQuery } from "@/lib/questions";

/** The question bank now lives inside Practice; old links (/questions?chapter=…) keep working. */
export default async function QuestionsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const qs = filterQuery(await searchParams).toString();
  redirect(`/practice${qs ? `?${qs}` : ""}#questions`);
}

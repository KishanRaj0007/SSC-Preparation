import { NextRequest, NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { setSchedule } from "@/lib/dump";

/** Owner only: create or change the daily Windows backup task (form field "at", e.g. 21:00). */
export async function POST(req: NextRequest) {
  const user = await apiUser();
  if (!user || user.role !== "OWNER") return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const at = String((await req.formData()).get("at") ?? "21:00");
  const back = (q: string) => NextResponse.redirect(new URL(`/settings?tab=backup&${q}`, req.url), 303);
  try {
    await setSchedule(at);
    return back(`restored=${encodeURIComponent(`Daily backup scheduled at ${at}.`)}`);
  } catch (e) {
    return back(`error=${encodeURIComponent((e as Error).message.slice(0, 300))}`);
  }
}

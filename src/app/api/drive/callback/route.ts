import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { exchangeCode } from "@/lib/drive";

/** Google redirects here after consent. */
export async function GET(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.redirect(new URL("/login", req.url));
  const sp = req.nextUrl.searchParams;
  const jar = await cookies();
  const state = jar.get("drive_state")?.value;
  jar.delete("drive_state");
  const back = (q: string) => NextResponse.redirect(new URL(`/settings?tab=backup&${q}`, req.url));
  if (sp.get("error")) return back(`error=${encodeURIComponent(`Google: ${sp.get("error")}`)}`);
  if (!state || state !== sp.get("state") || !sp.get("code")) return back("error=Sign-in%20check%20failed%3A%20try%20again");
  try {
    await exchangeCode(user.id, sp.get("code")!);
    const prev = (user.settings ?? {}) as { backup?: object };
    await db.user.update({ where: { id: user.id }, data: { settings: { ...prev, backup: { ...(prev.backup ?? {}), driveEnabled: true } } } });
  } catch (e) {
    return back(`error=${encodeURIComponent((e as Error).message.slice(0, 200))}`);
  }
  return back("restored=Google%20Drive%20connected.%20Daily%20backup%20is%20on.");
}

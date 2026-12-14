import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { authUrl, driveConfigured } from "@/lib/drive";
import { hasIntegrationKey } from "@/lib/secret-box";

/** Starts the Google sign-in / consent screen for Drive backup. */
export async function GET(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.redirect(new URL("/login", req.url));
  const back = (m: string) => NextResponse.redirect(new URL(`/settings?tab=backup&error=${encodeURIComponent(m)}`, req.url));
  if (!driveConfigured()) return back("Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env first (see GUIDE.md → Google Drive backup).");
  if (!hasIntegrationKey()) return back("Add INTEGRATION_KEY (24+ random characters) to .env first.");
  const state = randomBytes(24).toString("base64url");
  (await cookies()).set("drive_state", state, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 600, secure: req.nextUrl.protocol === "https:" });
  return NextResponse.redirect(authUrl(state));
}

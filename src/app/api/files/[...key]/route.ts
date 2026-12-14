import { NextRequest, NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { readLocal, readUrl, storageDriver } from "@/lib/storage";

const TYPES: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", pdf: "application/pdf", json: "application/json" };

/** Serves stored files to signed-in users: streamed from local storage, or a redirect to a short-lived signed URL in S3 mode. */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ key: string[] }> }) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const { key } = await ctx.params;
  const k = key.map(decodeURIComponent).join("/");
  if (k.split("/").includes("..")) return NextResponse.json({ error: "not found" }, { status: 404 });
  // personal uploads (theory photos, flashcard images, note images) are private to their owner
  if (k.startsWith("user/") && k.split("/")[1] !== user.id) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (storageDriver !== "local") return NextResponse.redirect(await readUrl(k), 302);
  try {
    const buf = await readLocal(k);
    return new NextResponse(new Uint8Array(buf), { headers: { "Content-Type": TYPES[k.split(".").pop()!.toLowerCase()] ?? "application/octet-stream", "Cache-Control": "private, max-age=3600" } });
  } catch {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
}

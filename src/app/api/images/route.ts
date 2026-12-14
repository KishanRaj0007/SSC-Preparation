import { NextRequest, NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { fileUrl } from "@/lib/constants";
import { putObject } from "@/lib/storage";

const EXT: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" };
const MAX = 8 * 1024 * 1024;

/**
 * Personal image upload (theory photos, flashcard images, pasted note images).
 * Stored with the configured storage driver (local folder in development, S3/R2 in production) under user/<id>/.
 */
export async function POST(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file" }, { status: 400 });
  const ext = EXT[file.type];
  if (!ext) return NextResponse.json({ error: "Only PNG, JPEG, WebP or GIF images" }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: "Image is larger than 8 MB" }, { status: 400 });
  const key = `user/${user.id}/images/${crypto.randomUUID()}.${ext}`;
  await putObject(key, Buffer.from(await file.arrayBuffer()), file.type);
  return NextResponse.json({ key, url: fileUrl(key) });
}

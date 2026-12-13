import { createWriteStream, promises as fs } from "fs";
import path from "path";
import { Readable } from "stream";
import { pipeline } from "stream/promises";
import { NextRequest, NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { storageDriver } from "@/lib/storage";

/** Development-only upload target when STORAGE_DRIVER=local: streams the PDF to the local storage folder. */
export async function PUT(req: NextRequest) {
  if (storageDriver !== "local") return NextResponse.json({ error: "local storage is disabled" }, { status: 400 });
  const user = await apiUser();
  if (!user || user.role !== "OWNER") return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const doc = await db.sourceDocument.findUnique({ where: { id: req.nextUrl.searchParams.get("id") ?? "" } });
  if (!doc || !req.body) return NextResponse.json({ error: "not found" }, { status: 404 });
  const root = path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.LOCAL_STORAGE_DIR ?? "./.localdb/storage");
  const target = path.join(/*turbopackIgnore: true*/ root, doc.storageKey);
  if (!target.startsWith(root)) return NextResponse.json({ error: "bad key" }, { status: 400 });
  await fs.mkdir(path.dirname(target), { recursive: true });
  await pipeline(Readable.fromWeb(req.body as import("stream/web").ReadableStream), createWriteStream(target));
  const st = await fs.stat(target);
  await db.sourceDocument.update({ where: { id: doc.id }, data: { sizeBytes: BigInt(st.size) } });
  return NextResponse.json({ ok: true, size: st.size });
}

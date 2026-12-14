import { createReadStream, existsSync } from "fs";
import path from "path";
import { Readable } from "stream";
import { NextRequest, NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { BACKUP_DIR, makeDump } from "@/lib/dump";

/**
 * Owner only: download the whole database as a pg_dump file (question bank + everyone's progress + accounts).
 *   GET /api/backup/dump                    makes a fresh dump now (also kept in backups\) and downloads it
 *   GET /api/backup/dump?file=ssc-….dump    downloads one already in backups\
 */
export async function GET(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  if (user.role !== "OWNER") return NextResponse.json({ error: "Only the owner account can download the database." }, { status: 403 });
  const asked = req.nextUrl.searchParams.get("file");
  let name: string, file: string;
  if (asked) {
    if (!/^ssc-\d{8}-\d{4}\.dump$/.test(asked)) return NextResponse.json({ error: "bad file name" }, { status: 400 });
    name = asked; file = path.join(BACKUP_DIR, asked);
    if (!existsSync(file)) return NextResponse.json({ error: "not found" }, { status: 404 });
  } else {
    try {
      ({ name, file } = await makeDump());
    } catch (e) {
      const msg = (e as Error).message;
      await db.backupRun.create({ data: { userId: user.id, target: "download", kind: "dump", ok: false, message: msg.slice(0, 300) } });
      return NextResponse.redirect(new URL(`/settings?tab=backup&error=${encodeURIComponent("Database dump failed: " + msg)}`, req.url), 303);
    }
  }
  const { size } = await import("fs/promises").then((f) => f.stat(file));
  await db.backupRun.create({ data: { userId: user.id, target: "download", kind: "dump", ok: true, bytes: size, fileName: name } });
  return new Response(Readable.toWeb(createReadStream(file)) as ReadableStream, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Length": String(size),
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
}

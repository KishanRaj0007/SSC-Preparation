import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { presignUpload, storageDriver } from "@/lib/storage";

const start = z.object({
  fileName: z.string().min(1).max(300).regex(/\.pdf$/i, "Only PDF files"),
  size: z.number().int().positive().max(2 * 1024 ** 3),
  subject: z.enum(["MATH", "ENGLISH", "GA", "REASONING"]),
  title: z.string().min(1).max(200),
  language: z.string().max(20).default("eng"),
  parserProfile: z.string().max(40).default("auto"),
});

/** Step 1: create the document row and hand back where to upload the bytes. */
export async function POST(req: NextRequest) {
  const user = await apiUser();
  if (!user || user.role !== "OWNER") return NextResponse.json({ error: "Only the owner can upload books." }, { status: 403 });
  const p = start.safeParse(await req.json());
  if (!p.success) return NextResponse.json({ error: p.error.issues[0].message }, { status: 400 });
  const d = p.data;
  const subject = await db.subject.findUniqueOrThrow({ where: { code: d.subject } });
  const safeName = d.fileName.replace(/[^\w.\- ]+/g, "_");
  const doc = await db.sourceDocument.create({
    data: { subjectId: subject.id, title: d.title, fileName: safeName, storageKey: `pending/${crypto.randomUUID()}`, sizeBytes: BigInt(d.size), language: d.language, parserProfile: d.parserProfile, status: "UPLOADED" },
  });
  const key = `pdfs/${doc.id}/${safeName}`;
  await db.sourceDocument.update({ where: { id: doc.id }, data: { storageKey: key } });
  const url = await presignUpload(key, "application/pdf");
  return NextResponse.json({ id: doc.id, driver: storageDriver, url: url ?? `/api/upload/local?id=${doc.id}` });
}

/** Step 2: the bytes are in storage — queue the probe job (which chains extract → parse → classify → dedupe). */
export async function PATCH(req: NextRequest) {
  const user = await apiUser();
  if (!user || user.role !== "OWNER") return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = (await req.json()) as { id?: string };
  const doc = id ? await db.sourceDocument.findUnique({ where: { id } }) : null;
  if (!doc) return NextResponse.json({ error: "not found" }, { status: 404 });
  await db.sourceDocument.update({ where: { id: doc.id }, data: { status: "QUEUED" } });
  await db.ingestJob.create({ data: { type: "probe", documentId: doc.id } });
  return NextResponse.json({ ok: true });
}

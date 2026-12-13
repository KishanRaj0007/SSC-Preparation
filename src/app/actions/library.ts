"use server";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

const JOB_TYPES = ["probe", "extract", "parse", "classify", "dedupe", "ai_solutions"] as const;

async function owner() {
  const u = await requireUser();
  if (u.role !== "OWNER") throw new Error("Only the owner can manage the library.");
  return u;
}

/** Queues a worker job unless an identical one is already queued/running (mirrors the worker's enqueue). */
export async function enqueueJob(fd: FormData) {
  await owner();
  const type = String(fd.get("type"));
  if (!JOB_TYPES.includes(type as (typeof JOB_TYPES)[number])) return;
  const documentId = String(fd.get("documentId") ?? "") || null;
  let params: Prisma.InputJsonValue = {};
  try { params = JSON.parse(String(fd.get("params") || "{}")); } catch { /* keep {} */ }
  const dup = await db.ingestJob.findFirst({ where: { type, documentId, status: { in: ["QUEUED", "RUNNING"] } } });
  if (!dup) await db.ingestJob.create({ data: { type, documentId, params } });
  if (documentId) await db.sourceDocument.update({ where: { id: documentId }, data: { status: "QUEUED" } });
  revalidatePath(documentId ? `/library/${documentId}` : "/library");
}

export async function cancelJob(fd: FormData) {
  await owner();
  const id = String(fd.get("id"));
  // QUEUED jobs are cancelled directly; RUNNING jobs are cancelled by the worker on its next heartbeat
  await db.ingestJob.updateMany({ where: { id, status: { in: ["QUEUED", "RUNNING"] } }, data: { status: "CANCELLED", message: "cancelled from the web app" } });
  revalidatePath("/library");
}

export async function retryJob(fd: FormData) {
  await owner();
  const id = String(fd.get("id"));
  await db.ingestJob.updateMany({ where: { id, status: { in: ["FAILED", "CANCELLED"] } }, data: { status: "QUEUED", attempts: 0, message: "retry requested", lockedBy: null } });
  revalidatePath("/library");
}

/** Re-run extraction for failed / needs-review pages only (page-level resume). */
export async function retryPages(fd: FormData) {
  await owner();
  const documentId = String(fd.get("documentId"));
  const engine = String(fd.get("engine") || "");
  const pages = await db.sourcePage.findMany({ where: { documentId, status: { in: ["FAILED", "NEEDS_REVIEW", "PENDING"] } }, select: { pageNo: true } });
  if (!pages.length) return;
  await db.ingestJob.create({ data: { type: "extract", documentId, params: { pageList: pages.map((p) => p.pageNo), force: true, ...(engine ? { engine } : {}) } } });
  revalidatePath(`/library/${documentId}`);
}

export async function updateDocument(fd: FormData) {
  await owner();
  const id = String(fd.get("id"));
  await db.sourceDocument.update({ where: { id }, data: { title: String(fd.get("title")), parserProfile: String(fd.get("parserProfile") || "auto"), language: String(fd.get("language") || "eng") } });
  revalidatePath(`/library/${id}`);
}

export async function setPageStatus(fd: FormData) {
  await owner();
  const id = String(fd.get("pageId"));
  const status = String(fd.get("status")) as "DONE" | "SKIPPED" | "NEEDS_REVIEW";
  if (!["DONE", "SKIPPED", "NEEDS_REVIEW"].includes(status)) return;
  const p = await db.sourcePage.update({ where: { id }, data: { status, method: status === "DONE" ? "manual" : undefined } });
  revalidatePath(`/library/${p.documentId}`);
}

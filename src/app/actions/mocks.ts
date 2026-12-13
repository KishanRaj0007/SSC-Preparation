"use server";
import { SubjectCode } from "@prisma/client";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { MockConfig, buildMock } from "@/lib/mock";

export async function startTemplateMock(fd: FormData) {
  const u = await requireUser();
  const t = await db.mockTemplate.findUniqueOrThrow({ where: { id: String(fd.get("templateId")) } });
  const m = await buildMock(u.id, t.name, t.config as unknown as MockConfig, t.id).catch((e: Error) => e);
  if (m instanceof Error) redirect(`/mocks?error=${encodeURIComponent(m.message)}`);
  redirect(`/mocks/${m.id}`);
}

/** Custom mock: per-subject counts, marking scheme and duration are all editable. */
export async function startCustomMock(fd: FormData) {
  const u = await requireUser();
  const marks = Number(fd.get("marks") ?? 3) || 3;
  const negative = Number(fd.get("negative") ?? 1);
  const sections = (["MATH", "REASONING", "ENGLISH", "GA"] as SubjectCode[])
    .map((s) => ({ key: s.toLowerCase(), name: { MATH: "Mathematics", REASONING: "Reasoning", ENGLISH: "English", GA: "General Awareness" }[s], subject: s, count: Math.min(200, Number(fd.get(`count_${s}`) ?? 0) || 0), marks, negative: Number.isFinite(negative) ? negative : 1 }))
    .filter((s) => s.count > 0);
  const chapterId = String(fd.get("chapter") ?? "");
  if (chapterId) {
    const ch = await db.chapter.findUnique({ where: { id: chapterId }, include: { subject: true } });
    if (ch) for (const s of sections) if (s.subject === ch.subject.code) Object.assign(s, { chapterIds: [chapterId], name: ch.name });
  }
  if (!sections.length) redirect("/mocks?error=Choose%20at%20least%20one%20section");
  const cfg: MockConfig = { durationMin: Math.max(1, Math.min(300, Number(fd.get("duration") ?? 30) || 30)), sections, selection: (String(fd.get("selection") || "unattempted-first") as MockConfig["selection"]) };
  if (fd.get("save") === "on") {
    await db.mockTemplate.create({ data: { name: String(fd.get("name") || "Custom mock"), kind: chapterId ? "chapter" : "custom", config: cfg as object } });
  }
  const m = await buildMock(u.id, String(fd.get("name") || "Custom mock"), cfg).catch((e: Error) => e);
  if (m instanceof Error) redirect(`/mocks?error=${encodeURIComponent(m.message)}`);
  redirect(`/mocks/${m.id}`);
}

export async function saveTemplateConfig(fd: FormData) {
  const u = await requireUser();
  if (u.role !== "OWNER") return;
  const id = String(fd.get("id"));
  try {
    const cfg = JSON.parse(String(fd.get("config"))) as MockConfig;
    if (!Array.isArray(cfg.sections) || !cfg.durationMin) throw new Error("bad");
    await db.mockTemplate.update({ where: { id }, data: { config: cfg as object, sourceNote: String(fd.get("sourceNote") ?? "") } });
  } catch {
    redirect(`/mocks?error=${encodeURIComponent("Template config must be valid JSON with durationMin and sections")}`);
  }
  redirect("/mocks");
}

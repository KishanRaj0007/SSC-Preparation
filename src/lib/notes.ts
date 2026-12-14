import "server-only";
import { Prisma } from "@prisma/client";

export type NoteSP = { kind?: string; subject?: string; chapter?: string; tag?: string; q?: string; archived?: string; pinned?: string };

export function noteWhere(userId: string, sp: NoteSP): Prisma.NoteWhereInput {
  return {
    userId,
    archived: sp.archived === "1",
    ...(sp.kind ? { kind: sp.kind } : {}),
    ...(sp.subject ? { subject: sp.subject as never } : {}),
    ...(sp.chapter ? { chapterId: sp.chapter } : {}),
    ...(sp.tag ? { tags: { has: sp.tag } } : {}),
    ...(sp.pinned === "1" ? { pinned: true } : {}),
    ...(sp.q ? { OR: [{ title: { contains: sp.q, mode: "insensitive" } }, { body: { contains: sp.q, mode: "insensitive" } }, { tags: { has: sp.q.toLowerCase() } }] } : {}),
  };
}

export function noteQuery(sp: NoteSP) {
  return new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]).toString();
}

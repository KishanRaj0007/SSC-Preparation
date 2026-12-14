import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { advanceSection, MockConfig, MockResponse, MockState, sectionLayout, submitMock } from "@/lib/mock";

const resp = z.record(z.string(), z.object({
  key: z.string().max(4).nullable(), timeMs: z.number().int().min(0).max(36e6), marked: z.boolean(), visited: z.boolean(),
  visits: z.array(z.number().int().min(0).max(36e6)).max(200).optional(),
}));
const body = z.object({
  responses: resp,
  submit: z.boolean().default(false),
  advance: z.number().int().min(0).optional(), // finish this section (sectional lock)
  pause: z.enum(["pause", "resume"]).optional(),
});

/**
 * Autosave, section advance, pause/resume and submit. The server owns the clock:
 * section end times and the deadline live in the database, so a refresh or a second tab cannot reset them.
 * Answers to a locked (finished) section are never overwritten.
 */
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const { id } = await ctx.params;
  const p = body.safeParse(await req.json());
  if (!p.success) return NextResponse.json({ error: p.error.issues[0].message }, { status: 400 });
  const mock = await db.mockAttempt.findFirst({ where: { id, userId: user.id } });
  if (!mock) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (mock.submittedAt) return NextResponse.json({ ok: true, submitted: true });
  const cfg = mock.config as unknown as MockConfig;
  let state = (mock.state ?? {}) as MockState;
  const prev = (mock.responses ?? {}) as Record<string, MockResponse>;
  const now = Date.now();

  let responses = Object.fromEntries(Object.entries(p.data.responses).filter(([k]) => mock.questionIds.includes(k)));
  if (cfg.sectionLock) {
    const layout = sectionLayout(cfg, mock.questionIds, () => undefined);
    const cur = state.sec ?? 0;
    const locked = new Set(layout.slice(0, cur).flatMap((l) => l.ids));
    const ahead = new Set(layout.slice(cur + 1).flatMap((l) => l.ids));
    responses = Object.fromEntries(Object.entries({ ...prev, ...responses }).map(([k, v]) => [k, locked.has(k) ? prev[k] ?? v : ahead.has(k) ? prev[k] : v]).filter(([, v]) => v));
  }

  // pause / resume: only for mocks without the no-pause rule (custom drills)
  let deadlineAt = mock.deadlineAt;
  if (p.data.pause && !cfg.noPause && !cfg.sectionLock) {
    if (p.data.pause === "pause" && !state.pausedAt) state = { ...state, pausedAt: now };
    if (p.data.pause === "resume" && state.pausedAt) {
      const gap = now - state.pausedAt;
      deadlineAt = new Date(deadlineAt.getTime() + gap);
      state = { ...state, pausedAt: null, pausedMs: (state.pausedMs ?? 0) + gap };
    }
  }
  const sectionExpired = cfg.sectionLock && state.secEndsAt != null && now > state.secEndsAt + 3000;
  const late = !state.pausedAt && now > deadlineAt.getTime() + 60_000;

  await db.mockAttempt.update({ where: { id }, data: { responses: responses as Prisma.InputJsonValue, state: state as Prisma.InputJsonValue, deadlineAt } });

  if (cfg.sectionLock && (p.data.advance != null || sectionExpired)) {
    state = await advanceSection(id, user.id, p.data.advance ?? state.sec ?? 0);
  }
  const allDone = cfg.sectionLock && (state.sec ?? 0) >= cfg.sections.length;
  if (p.data.submit || late || allDone) {
    await submitMock(user, id, responses);
    return NextResponse.json({ ok: true, submitted: true });
  }
  return NextResponse.json({ ok: true, submitted: false, state, deadlineAt: deadlineAt.getTime(), serverNow: now });
}

/* Idempotent seed: subjects, chapter taxonomy, pattern library, theory,
   mock templates. Existing rows are left untouched (your edits are safe).
   Run: npm run db:seed */
import { Prisma, PrismaClient, SubjectCode, TheoryKind } from "@prisma/client";
import { PATTERNS } from "./seed-data/patterns";
import { CHAPTERS } from "./seed-data/taxonomy";
import { THEORY } from "./seed-data/theory";
import { readFileSync } from "node:fs";
import { join } from "node:path";

type SubChapter = {
  chapter: string; slug: string; parent: string | null; parentNew: [string, string, string, string] | null;
  patterns: { slug: string; name: string; parent?: string; description: string; approach: string; rules: Record<string, unknown> }[];
};

const db = new PrismaClient();
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

const SUBJECTS: { code: SubjectCode; name: string; order: number }[] = [
  { code: "MATH", name: "Quantitative Aptitude", order: 1 },
  { code: "REASONING", name: "General Intelligence & Reasoning", order: 2 },
  { code: "ENGLISH", name: "English Language", order: 3 },
  { code: "GA", name: "General Awareness", order: 4 },
  { code: "COMPUTER", name: "Computer Knowledge", order: 5 },
];

// Mock presets. Editable in the app — check them against the SSC notice when it is published.
// Tier-I sectional timing (15 min per section) is widely reported for the 2026 cycle; the Tier-II
// module minutes below are the ones the user specified and are not confirmed by an official notice here.
const T2 = (key: string, name: string, subject: string, count: number, minutes: number) => ({ key, name, subject, count, marks: 3, negative: 1, minutes });
const T1 = (key: string, name: string, subject: string) => ({ key, name, subject, count: 25, marks: 2, negative: 0.5, minutes: 15 });
const MOCKS = [
  {
    name: "Tier-I full mock — 2026 pattern (sectional lock)", kind: "tier1", official: true,
    sourceNote: "4 sections × 25 Q, +2 / −0.5. Each section has its own 15-minute timer, a fixed order, no going back, and unused time does not carry over.",
    config: {
      durationMin: 60, sectionLock: true, noPause: true, blueprint: true, selection: "unattempted-first",
      sections: [T1("rsn", "General Intelligence & Reasoning", "REASONING"), T1("ga", "General Awareness", "GA"), T1("math", "Quantitative Aptitude", "MATH"), T1("eng", "English Comprehension", "ENGLISH")],
    },
  },
  {
    name: "Tier-II Paper-I — 2026 module timing (with Computer & DEST)", kind: "tier2", official: true,
    sourceNote: "Modules in fixed order with their own timers: Maths 30 Q/30 min, Reasoning 30/30, English 45/40, GA 25/20, Computer 20/15 (qualifying), then an optional 15-minute DEST typing test. +3 / −1.",
    config: {
      durationMin: 135, sectionLock: true, noPause: true, blueprint: true, includeDest: true, selection: "unattempted-first",
      sections: [T2("math", "Mathematical Abilities", "MATH", 30, 30), T2("rsn", "Reasoning & General Intelligence", "REASONING", 30, 30),
        T2("eng", "English Language & Comprehension", "ENGLISH", 45, 40), T2("ga", "General Awareness", "GA", 25, 20), T2("comp", "Computer Knowledge (qualifying)", "COMPUTER", 20, 15)],
    },
  },
  { name: "Maths speed — 30 Q in 30 min", kind: "sectional", official: false, sourceNote: "Tier-II Maths module pace.", config: { durationMin: 30, blueprint: true, sections: [T2("math", "Mathematics", "MATH", 30, 30)], selection: "unattempted-first" } },
  { name: "Reasoning speed — 30 Q in 30 min", kind: "sectional", official: false, sourceNote: "Tier-II Reasoning module pace.", config: { durationMin: 30, blueprint: true, sections: [T2("rsn", "Reasoning", "REASONING", 30, 30)], selection: "unattempted-first" } },
  { name: "English speed — 45 Q in 40 min", kind: "sectional", official: false, sourceNote: "Tier-II English module pace.", config: { durationMin: 40, blueprint: true, sections: [T2("eng", "English", "ENGLISH", 45, 40)], selection: "unattempted-first" } },
  { name: "Computer — 20 Q in 15 min", kind: "sectional", official: false, sourceNote: "Tier-II Section III pace (qualifying).", config: { durationMin: 15, sections: [T2("comp", "Computer Knowledge", "COMPUTER", 20, 15)], selection: "unattempted-first" } },
  {
    name: "All-subject red-error mock", kind: "errors", official: false, sourceNote: "Only questions that are red or yellow in your Error Notebook.",
    config: { durationMin: 40, selection: "errors", sections: [T2("math", "Maths", "MATH", 10, 0), T2("rsn", "Reasoning", "REASONING", 10, 0), T2("eng", "English", "ENGLISH", 10, 0), T2("ga", "GA", "GA", 10, 0)].map(({ minutes: _m, ...x }) => x) },
  },
  {
    name: "GA sprint — 25 Q in 10 min", kind: "sectional", official: false, sourceNote: "Tier-II GA module size; tight timing for recall speed.",
    config: { durationMin: 10, sections: [{ key: "ga", name: "General Awareness", subject: "GA", count: 25, marks: 3, negative: 1 }], selection: "random" },
  },
  {
    name: "GA weak-area mock — 50 Q", kind: "custom", official: false, sourceNote: "Pulls red/yellow GA questions first.",
    config: { durationMin: 20, sections: [{ key: "ga", name: "General Awareness", subject: "GA", count: 50, marks: 3, negative: 1 }], selection: "weak-first" },
  },
];
// Older presets kept for comparison but no longer marked as the official pattern.
const RETIRED = ["Tier-II Paper-I — Sections I & II (390 marks)", "Tier-I full mock (200 marks)"];

async function main() {
  for (const s of SUBJECTS) {
    await db.subject.upsert({ where: { code: s.code }, create: s, update: { name: s.name, order: s.order } });
  }
  const subj = Object.fromEntries((await db.subject.findMany()).map((s) => [s.code, s.id])) as Record<SubjectCode, string>;

  for (const [code, list] of Object.entries(CHAPTERS) as [SubjectCode, { name: string; area: string }[]][]) {
    let order = 1;
    for (const c of list) {
      const slug = slugify(c.name);
      await db.chapter.upsert({
        where: { subjectId_slug: { subjectId: subj[code], slug } },
        create: { subjectId: subj[code], name: c.name, slug, order, area: c.area },
        update: {},
      });
      order++;
    }
  }
  const chapterId = async (code: SubjectCode, ref?: string) => {
    if (!ref) return null;
    const c = await db.chapter.findUnique({ where: { subjectId_slug: { subjectId: subj[code], slug: slugify(ref) } } });
    return c?.id ?? null; // GA chapters exist only after the GA book is parsed
  };

  let t = 0;
  for (const th of THEORY) {
    const exists = await db.theoryItem.findUnique({ where: { slug: th.slug } });
    if (exists) continue;
    await db.theoryItem.create({
      data: {
        subjectId: subj[th.subject], chapterId: await chapterId(th.subject, th.chapter), slug: th.slug, kind: th.kind as TheoryKind,
        title: th.title, body: th.body, example: th.example ?? "", recallPrompt: th.recall ?? "", tags: th.tags ?? [],
        origin: "curated", verified: false, timeSensitive: !!th.timeSensitive,
        sourceNote: "Curated standard material (not extracted from the Kiran PDFs). Verify and tick ‘verified’.",
      },
    });
    t++;
  }
  // attach theory to chapters that appeared later (e.g. after the GA book was parsed)
  for (const th of THEORY) {
    if (!th.chapter) continue;
    const cid = await chapterId(th.subject, th.chapter);
    if (cid) await db.theoryItem.updateMany({ where: { slug: th.slug, chapterId: null }, data: { chapterId: cid } });
  }

  let p = 0;
  for (const ps of PATTERNS) {
    const cid = await chapterId(ps.subject, ps.chapter);
    const exists = await db.pattern.findUnique({ where: { slug: ps.slug } });
    if (!exists) {
      await db.pattern.create({
        data: {
          subjectId: subj[ps.subject], chapterId: cid, slug: ps.slug, name: ps.name, description: ps.description,
          approach: ps.approach, shortcuts: ps.shortcuts ?? "", traps: ps.traps ?? "", rules: ps.rules,
        },
      });
      p++;
    } else if (!exists.chapterId && cid) {
      await db.pattern.update({ where: { id: exists.id }, data: { chapterId: cid } });
    }
    for (const ts of ps.theory ?? []) {
      const th = await db.theoryItem.findUnique({ where: { slug: ts } });
      const pat = await db.pattern.findUnique({ where: { slug: ps.slug } });
      if (th && pat) {
        await db.patternTheory.upsert({
          where: { patternId_theoryId: { patternId: pat.id, theoryId: th.id } },
          create: { patternId: pat.id, theoryId: th.id }, update: {},
        });
      }
    }
  }
  // Detailed sub-patterns, one per question (Maths from notes_build/patterns/taxonomy.py, the other
  // subjects from tax_*.py via export.py). Unlike the library above, these are kept in sync on every
  // seed: the app has no editor for them, and the classifier relies on `rules.seq` (first match wins).
  const read = (f: string) => JSON.parse(readFileSync(join(__dirname, "seed-data", f), "utf8"));
  const SUBS: { subject: keyof typeof subj; chapters: SubChapter[] }[] = [
    { subject: "MATH", chapters: read("math-subpatterns.json") }, ...read("subpatterns.json"),
  ];
  let sp = 0;
  for (const { subject, chapters } of SUBS) {
    let seq = 0;
    const subjectId = subj[subject], parents = new Set<string>();
    for (const ch of chapters) {
      const cid = await chapterId(subject, ch.chapter ?? ch.slug);
      if (!cid) { console.warn(`seed: ${subject} has no chapter "${ch.chapter ?? ch.slug}" yet; its sub-patterns wait for the next seed`); continue; }
      let parentSlug = ch.parent;
      if (!parentSlug && ch.parentNew) {
        const [slug, name, description, approach] = ch.parentNew;
        await db.pattern.upsert({
          where: { slug },
          create: { subjectId, chapterId: cid, slug, name, description, approach, rules: {} },
          update: { chapterId: cid, name, description, approach },
        });
        parentSlug = slug;
      }
      const parent = parentSlug ? await db.pattern.findUnique({ where: { slug: parentSlug } }) : null;
      for (const p of ch.patterns) {
        const own = p.parent ? await db.pattern.findUnique({ where: { slug: p.parent } }) : null;
        const up = own ?? parent;
        if (up) parents.add(up.id);
        const data = {
          subjectId, chapterId: cid, parentId: up?.id ?? null, name: p.name,
          description: p.description, approach: p.approach, rules: { ...p.rules, seq: ++seq } as Prisma.InputJsonObject,
        };
        await db.pattern.upsert({ where: { slug: p.slug }, create: { slug: p.slug, ...data }, update: data });
        sp++;
      }
    }
    // outside Maths a broad pattern with sub-patterns is linked only through them, so the two can never disagree
    if (subject !== "MATH") await db.pattern.updateMany({ where: { id: { in: [...parents] } }, data: { rules: {} } });
  }
  for (const m of MOCKS) {
    const exists = await db.mockTemplate.findFirst({ where: { name: m.name, userId: null } });
    if (!exists) await db.mockTemplate.create({ data: m });
  }
  await db.mockTemplate.updateMany({ where: { name: { in: RETIRED }, official: true }, data: { official: false, sourceNote: "2025 pattern (shared section time). Kept for comparison." } });
  // ask the worker to (re)classify questions against the pattern library
  const pending = await db.ingestJob.findFirst({ where: { type: "classify", status: { in: ["QUEUED", "RUNNING"] } } });
  if (!pending) await db.ingestJob.create({ data: { type: "classify", params: { chain: false } } });
  console.log(`seed: +${t} theory items, +${p} patterns, ${sp} sub-patterns synced, ${MOCKS.length} mock templates checked; classify job queued`);
}

main().finally(() => db.$disconnect());

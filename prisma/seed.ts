/* Idempotent seed: subjects, chapter taxonomy, pattern library, theory,
   mock templates. Existing rows are left untouched (your edits are safe).
   Run: npm run db:seed */
import { PrismaClient, SubjectCode, TheoryKind } from "@prisma/client";
import { PATTERNS } from "./seed-data/patterns";
import { CHAPTERS } from "./seed-data/taxonomy";
import { THEORY } from "./seed-data/theory";

const db = new PrismaClient();
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

const SUBJECTS: { code: SubjectCode; name: string; order: number }[] = [
  { code: "MATH", name: "Quantitative Aptitude", order: 1 },
  { code: "REASONING", name: "General Intelligence & Reasoning", order: 2 },
  { code: "ENGLISH", name: "English Language", order: 3 },
  { code: "GA", name: "General Awareness", order: 4 },
];

// SSC CGL 2025 notification scheme. Editable in the app — verify against the 2027 notice when it is published.
const MOCKS = [
  {
    name: "Tier-II Paper-I — Sections I & II (390 marks)", kind: "full", official: true,
    sourceNote: "Structure per SSC CGL 2025 notification: Section I (Maths 30 + Reasoning 30, 1 h), Section II (English 45 + GA 25, 1 h); +3 / −1. Computer (Section III) is qualifying and not included.",
    config: {
      durationMin: 120,
      groups: [{ key: "S1", name: "Section I", minutes: 60 }, { key: "S2", name: "Section II", minutes: 60 }],
      sections: [
        { key: "math", name: "Mathematical Abilities", subject: "MATH", count: 30, marks: 3, negative: 1, group: "S1" },
        { key: "rsn", name: "Reasoning & General Intelligence", subject: "REASONING", count: 30, marks: 3, negative: 1, group: "S1" },
        { key: "eng", name: "English Language & Comprehension", subject: "ENGLISH", count: 45, marks: 3, negative: 1, group: "S2" },
        { key: "ga", name: "General Awareness", subject: "GA", count: 25, marks: 3, negative: 1, group: "S2" },
      ],
      selection: "unattempted-first",
    },
  },
  {
    name: "Tier-I full mock (200 marks)", kind: "full", official: true,
    sourceNote: "Per SSC CGL 2025 notification: 4 sections × 25 questions, +2 / −0.5, 60 minutes.",
    config: {
      durationMin: 60,
      sections: [
        { key: "rsn", name: "General Intelligence & Reasoning", subject: "REASONING", count: 25, marks: 2, negative: 0.5 },
        { key: "ga", name: "General Awareness", subject: "GA", count: 25, marks: 2, negative: 0.5 },
        { key: "math", name: "Quantitative Aptitude", subject: "MATH", count: 25, marks: 2, negative: 0.5 },
        { key: "eng", name: "English Comprehension", subject: "ENGLISH", count: 25, marks: 2, negative: 0.5 },
      ],
      selection: "unattempted-first",
    },
  },
  {
    name: "GA sprint — 25 Q in 10 min", kind: "subject", official: false, sourceNote: "Tier-II GA module size; tight timing for recall speed.",
    config: { durationMin: 10, sections: [{ key: "ga", name: "General Awareness", subject: "GA", count: 25, marks: 3, negative: 1 }], selection: "random" },
  },
  {
    name: "GA weak-area mock — 50 Q", kind: "custom", official: false, sourceNote: "Pulls red/yellow GA questions first.",
    config: { durationMin: 20, sections: [{ key: "ga", name: "General Awareness", subject: "GA", count: 50, marks: 3, negative: 1 }], selection: "weak-first" },
  },
];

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
  for (const m of MOCKS) {
    const exists = await db.mockTemplate.findFirst({ where: { name: m.name } });
    if (!exists) await db.mockTemplate.create({ data: m });
  }
  // ask the worker to (re)classify questions against the pattern library
  const pending = await db.ingestJob.findFirst({ where: { type: "classify", status: { in: ["QUEUED", "RUNNING"] } } });
  if (!pending) await db.ingestJob.create({ data: { type: "classify", params: { chain: false } } });
  console.log(`seed: +${t} theory items, +${p} patterns, ${MOCKS.length} mock templates checked; classify job queued`);
}

main().finally(() => db.$disconnect());

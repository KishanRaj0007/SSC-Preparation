import assert from "node:assert/strict";
import { test } from "node:test";
import { readiness, type SubjectInput } from "../src/lib/readiness";

const subj = (code: string, acc: number, n: number, avg: number, target: number): SubjectInput => ({ code, attempts: n, correct: Math.round(acc * n), avgSec: avg, targetSec: target, coverage: 0.8 });

test("strong, fast, consistent learner is likely to clear 340", () => {
  const r = readiness({ subjects: [subj("MATH", 0.97, 2000, 50, 60), subj("REASONING", 0.97, 2000, 40, 45), subj("ENGLISH", 0.96, 2000, 35, 40), subj("GA", 0.95, 2000, 20, 25)], mockAvgPct: null, mockCount: 0, studyDays14: 14, target: 340 });
  assert.ok(r.projected > 340, String(r.projected));
  assert.ok(r.pct > 50, String(r.pct));
});

test("no data gives a low estimate and flags it", () => {
  const r = readiness({ subjects: [], mockAvgPct: null, mockCount: 0, studyDays14: 0, target: 340 });
  assert.equal(r.enoughData, false);
  assert.ok(r.pct < 5);
});

test("slower than target lowers the projection", () => {
  const fast = readiness({ subjects: [subj("MATH", 0.9, 500, 50, 60)], mockAvgPct: null, mockCount: 0, studyDays14: 10, target: 340 });
  const slow = readiness({ subjects: [subj("MATH", 0.9, 500, 120, 60)], mockAvgPct: null, mockCount: 0, studyDays14: 10, target: 340 });
  assert.ok(slow.parts[0].projected < fast.parts[0].projected);
});

test("mock scores are blended in", () => {
  const base = { subjects: [subj("MATH", 0.8, 500, 60, 60)], studyDays14: 10, target: 340 };
  const a = readiness({ ...base, mockAvgPct: null, mockCount: 0 });
  const b = readiness({ ...base, mockAvgPct: 0.9, mockCount: 3 });
  assert.ok(b.projected > a.projected);
});

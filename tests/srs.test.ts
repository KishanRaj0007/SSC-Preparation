import assert from "node:assert/strict";
import { test } from "node:test";
import { EMPTY_STATE, balanceDue, gradeAttempt, schedule, scheduleRecall, smoothBacklog, type AttemptSignal, type SrsState } from "../src/lib/srs";

const T0 = new Date("2027-01-01T06:00:00Z");
const sig = (o: Partial<AttemptSignal> = {}): AttemptSignal => ({ correct: true, timeMs: 20_000, targetMs: 45_000, confidence: 3, guessed: false, hintUsed: false, ...o });
const days = (d: Date | null, from: Date) => (d!.getTime() - from.getTime()) / 864e5;

test("grades: wrong 0, guessed 2, clean & sure 5, medium confidence 4, slow lowers grade", () => {
  assert.equal(gradeAttempt(sig({ correct: false })), 0);
  assert.equal(gradeAttempt(sig({ correct: null })), 0);
  assert.equal(gradeAttempt(sig({ guessed: true })), 2);
  assert.equal(gradeAttempt(sig()), 5);
  assert.equal(gradeAttempt(sig({ confidence: 2 })), 4);
  assert.equal(gradeAttempt(sig({ timeMs: 90_000 })), 3);
  assert.equal(gradeAttempt(sig({ timeMs: 90_000, confidence: 1, hintUsed: true })), 3);
});

test("first clean correct answer is due after the first ladder step", () => {
  const o = schedule(EMPTY_STATE, sig(), T0);
  assert.ok(days(o.dueAt, T0) >= 1 && days(o.dueAt, T0) < 1.5);
  assert.equal(o.color, "green");
});

test("clean answers follow the ladder exactly: 1, 3, 7, 15, 30, 60, then every 60 days", () => {
  let s: SrsState = EMPTY_STATE;
  let now = T0;
  const gaps: number[] = [];
  for (let i = 0; i < 9; i++) {
    const o = schedule(s, sig(), now);
    gaps.push(Math.round(days(o.dueAt, now)));
    s = o;
    now = o.dueAt!;
  }
  assert.deepEqual(gaps, [1, 3, 7, 15, 30, 60, 60, 60, 60]);
});

test("a correct but slow answer repeats the same rung instead of climbing", () => {
  let s = schedule(EMPTY_STATE, sig(), T0); // rung 1
  s = schedule(s, sig(), s.dueAt!); // rung 2 (3 days)
  const slow = schedule(s, sig({ timeMs: 120_000 }), s.dueAt!);
  assert.equal(slow.stage, s.stage);
  assert.equal(Math.round(days(slow.dueAt, s.dueAt!)), 3);
  assert.equal(slow.needsSpeed, true);
});

test("a wrong answer resets the stage, marks red and comes back within a day", () => {
  let s = schedule(EMPTY_STATE, sig(), T0);
  s = schedule(s, sig(), s.dueAt!);
  s = schedule(s, sig(), s.dueAt!);
  const before = s.stage;
  const o = schedule(s, sig({ correct: false }), s.dueAt!);
  assert.ok(before >= 2);
  assert.equal(o.stage, 0);
  assert.equal(o.color, "red");
  assert.equal(o.lapses, 1);
  assert.ok(days(o.dueAt, s.dueAt!) <= 1);
});

test("guessed-correct answers are not treated as known", () => {
  const o = schedule(EMPTY_STATE, sig({ guessed: true }), T0);
  assert.equal(o.grade, 2);
  assert.equal(o.color, "red");
  assert.equal(o.stage, 0);
  assert.equal(o.lapses, 0);
  assert.equal(Math.round(days(o.dueAt, T0)), 1);
});

test("slow correct answers are flagged for speed work", () => {
  const o = schedule(EMPTY_STATE, sig({ timeMs: 120_000 }), T0);
  assert.equal(o.needsSpeed, true);
});

test("a custom ladder is respected", () => {
  const o = schedule(EMPTY_STATE, sig({ confidence: 2 }), T0, { ladder: [2, 5, 9] });
  assert.ok(Math.abs(days(o.dueAt, T0) - 2) < 0.01);
});

test("mastery needs a streak, a late stage and green", () => {
  let s: SrsState = EMPTY_STATE;
  let now = T0;
  let o = schedule(s, sig(), now);
  for (let i = 0; i < 4; i++) { s = o; now = o.dueAt!; o = schedule(s, sig(), now); }
  assert.equal(o.stage, 5); // 30-day rung
  assert.equal(o.mastered, true);
  assert.equal(schedule(EMPTY_STATE, sig(), T0).mastered, false);
});

test("recall: forgot resets, easy jumps two stages", () => {
  const f = scheduleRecall({ stage: 3, ease: 2.5 }, 0, T0);
  assert.equal(f.stage, 0);
  assert.equal(f.lapses, 1);
  assert.equal(Math.round(days(f.dueAt, T0)), 1);
  const e = scheduleRecall({ stage: 0, ease: 2.5 }, 3, T0);
  assert.equal(e.stage, 2);
});

test("load balancing moves a review to a lighter nearby day only when the ideal day is busy", () => {
  const ideal = new Date("2027-01-31T00:00:00Z");
  const quiet = new Map<string, number>();
  assert.equal(balanceDue(ideal, 30, quiet, 100).getTime(), ideal.getTime());
  const busy = new Map([["2027-01-31", 100], ["2027-01-30", 10]]);
  const moved = balanceDue(ideal, 30, busy, 100);
  assert.notEqual(moved.getTime(), ideal.getTime());
  assert.ok(Math.abs(days(moved, ideal)) <= 3);
});

test("recall cards also loop at the top rung", () => {
  const r = scheduleRecall({ stage: 6, ease: 2.5 }, 2, T0);
  assert.equal(r.stage, 6);
  assert.equal(Math.round(days(r.dueAt, T0)), 60);
});

test("backlog smoothing never puts more than the cap on a day while room exists", () => {
  const plan = smoothBacklog(250, [0, 40, 90, 100, 10, 0, 0], 100);
  const load = [0, 40, 90, 100, 10, 0, 0];
  for (const d of plan) load[d]++;
  assert.ok(load.every((n) => n <= 100), String(load));
  assert.equal(plan.filter((d) => d === 0).length, 100);
});

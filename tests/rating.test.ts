import assert from "node:assert/strict";
import { test } from "node:test";
import { BASE, MARKS, RANKS, credit, nextRank, rankOf, rate, type Answer, type Shares } from "../src/lib/rating";

const shares: Shares = Object.fromEntries(Object.keys(MARKS).map((s) => [s, Object.fromEntries([...Array(20)].map((_, i) => [`${s}${i}`, 0.05]))]));
const a = (o: Partial<Answer> = {}): Answer => ({ q: "q", subject: "MATH", chapter: "MATH0", tier: 1, correct: true, answered: true, sec: 30, guessed: false, hint: false, day: "2027-01-01", ...o });
/** n questions per subject over `chapters` chapters with the given accuracy. */
const person = (n: number, chapters: number, acc: number, sec: number, subjects = Object.keys(MARKS)) =>
  subjects.flatMap((s) => [...Array(n)].map((_, i) => a({ q: `${s}-${i}`, subject: s, chapter: `${s}${i % chapters}`, correct: (i * 0.618) % 1 < acc, sec })));
const mocks = (n: number, pct: number) => [...Array(n)].map(() => ({ pct, day: "2027-01-02" }));

test("credit follows the exam: speed, guesses, hints and negative marks", () => {
  assert.equal(credit(a()), 1);
  assert.equal(credit(a({ sec: 72 })), 0.75); // twice the 36 s target
  assert.equal(credit(a({ sec: 900 })), 0.5);
  assert.equal(credit(a({ hint: true })), 0.5);
  assert.equal(credit(a({ guessed: true })), 0.25);
  assert.equal(credit(a({ correct: false })), -1 / 3);
  assert.equal(credit(a({ answered: false, correct: null })), 0);
  assert.equal(credit(a({ correct: null })), null);
});

test("rank bounds leave no gaps", () => {
  RANKS.forEach((r, i) => { if (i) assert.equal(r.min, RANKS[i - 1].max! + 1); });
  assert.equal(rankOf(1199).title, "Newbie");
  assert.equal(rankOf(1200).title, "Pupil");
  assert.equal(rankOf(3100).title, "Legendary Grandmaster");
  assert.equal(nextRank(1199)?.title, "Pupil");
  assert.equal(nextRank(3000), null);
});

test("levels are earned", () => {
  const r = (n: number, ch: number, acc: number, sec: number, m = mocks(0, 0), subj?: string[]) => rate(person(n, ch, acc, sec, subj), m, shares).rating;
  assert.equal(rate([], [], shares).rating, BASE);
  assert.equal(rankOf(r(1000, 20, 1, 10, mocks(0, 0), ["MATH"])).title, "Newbie"); // one perfect subject is not enough
  assert.ok(r(1000, 20, 1, 10) < 2400); // even perfect practice cannot reach Grandmaster without mocks
  assert.ok(r(1000, 20, 1, 10, mocks(5, 1)) === 3200); // the ceiling
  assert.ok(r(200, 5, 0.6, 40) < r(200, 5, 0.8, 40));
  assert.ok(r(200, 2, 0.8, 40) < r(200, 20, 0.8, 40));
  assert.ok(r(200, 5, 0.8, 90) < r(200, 5, 0.8, 30));
});

test("it cannot be farmed, and it falls after wrong answers", () => {
  const once = [a()];
  assert.equal(rate([...once, ...Array(50).fill(a())], [], shares).rating, rate(once, [], shares).rating); // repeats on one day
  const good = person(200, 10, 1, 30);
  const bad = [...Array(60)].map((_, i) => a({ q: `bad${i}`, correct: false, day: "2027-01-05" }));
  const h = rate([...good, ...bad], [], shares).history;
  assert.ok(h[1].change < 0);
  // blind guessing (1 in 4 right, at −1/3) earns nothing
  assert.ok(rate(person(200, 10, 0.25, 10), [], shares).rating <= BASE + 20);
});

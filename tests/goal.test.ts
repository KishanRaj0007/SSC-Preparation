import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, milestones, monthStart, nextMonth, paceStatus, perDay, reach, revisionStep, target, weekStart } from "../src/lib/goal";
import { BOOKS, booksFor } from "../src/lib/goal-books";
import { lineFor, NUDGES, QUOTES } from "../src/lib/goal-quotes";

const ch = (total: number, left = total) => ({ total, left });

test("dates: weeks start on Monday, months roll over the year", () => {
  assert.equal(weekStart("2026-12-28"), "2026-12-28");
  assert.equal(weekStart("2027-01-03"), "2026-12-28");
  assert.equal(monthStart("2027-02-17"), "2027-02-01");
  assert.equal(nextMonth("2026-12-28"), "2027-01-01");
  assert.equal(addDays("2027-02-28", 1), "2027-03-01");
});

test("needed per day holds still during the day, falls after extra work and rises after a missed day", () => {
  assert.equal(perDay(21454, 0, 217), 99);
  assert.equal(perDay(21454 - 60, 60, 217), 99);
  assert.ok(perDay(21454 - 2000, 0, 216) < 99);
  assert.ok(perDay(21454, 0, 200) > 99);
  assert.equal(perDay(0, 0, 0), 0);
});

test("a period's target is its share of the days, and the last one takes all that is left", () => {
  assert.equal(target(1000, 0, "2027-01-04", "2027-01-11", "2027-04-14"), 70);
  assert.equal(target(930, 70, "2027-01-04", "2027-01-11", "2027-04-14"), 70);
  assert.equal(target(50, 0, "2027-07-26", "2027-08-02", "2027-07-31"), 50);
});

test("chapters are finished in order", () => {
  const a = ch(100, 40), b = ch(50, 0), c = ch(80);
  const r = reach([a, b, c], 60);
  assert.deepEqual(r.finished, [a]);
  assert.equal(r.next!.chapter, c);
  assert.equal(r.next!.share, 20 / 80);
  assert.equal(reach([a, b, c], 120).next, null);
});

test("milestones cover every month, add up to all that is left and finish every chapter once", () => {
  const cs = [ch(700), ch(500, 499), ch(300), ch(41)];
  const m = milestones(cs, "2026-12-28", "2027-08-02");
  assert.equal(m.length, 9);
  assert.equal(m[0].month, "2026-12-01");
  assert.equal(m.reduce((a, x) => a + x.n, 0), 1540);
  assert.deepEqual(m.flatMap((x) => x.finished), cs);
  assert.equal(m.at(-1)!.next, null);
});

test("revision step: all that was due, up to the daily cap, and done when nothing is waiting", () => {
  assert.deepEqual(revisionStep(60, 0, 100), { n: 0, target: 60, done: false });
  assert.deepEqual(revisionStep(20, 40, 100), { n: 40, target: 60, done: false });
  assert.deepEqual(revisionStep(0, 60, 100), { n: 60, target: 60, done: true });
  assert.deepEqual(revisionStep(150, 100, 100), { n: 100, target: 100, done: true });
  assert.deepEqual(revisionStep(0, 0, 100), { n: 0, target: 0, done: true });
});

test("pace status", () => {
  assert.equal(paceStatus(120, 100), "Ahead");
  assert.equal(paceStatus(95, 100), "On track");
  assert.equal(paceStatus(17, 99), "Behind");
});

test("quotes: a new pair every day, always with a page", () => {
  assert.ok(QUOTES.every(([t, p]) => t.length > 10 && p > 0));
  const n = QUOTES.length * NUDGES.length;
  assert.equal(new Set(Array.from({ length: n }, (_, i) => { const l = lineFor(i + 1); return l.text + l.nudge; })).size, n);
});

test("theory books: chapters lead to a book of the same subject", () => {
  assert.ok(BOOKS.every((b) => b.pages > 0));
  for (const b of BOOKS) for (const o of b.opens) assert.ok(booksFor(b.s, o.ch).includes(b));
});

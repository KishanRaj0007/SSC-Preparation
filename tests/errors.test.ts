import assert from "node:assert/strict";
import { test } from "node:test";
import { classifyEvent, nextErrorState, type ErrState } from "../src/lib/errors";

const base = { correct: true, guessed: false, timeMs: 20_000, targetMs: 36_000, confidence: 2 };

test("events: wrong, guess, ego-trap, clean, unclean", () => {
  assert.equal(classifyEvent({ ...base, correct: false }), "wrong");
  assert.equal(classifyEvent({ ...base, correct: null }), "wrong");
  assert.equal(classifyEvent({ ...base, guessed: true }), "guess");
  assert.equal(classifyEvent({ ...base, timeMs: 80_000 }), "slow");
  assert.equal(classifyEvent(base), "clean");
  assert.equal(classifyEvent({ ...base, timeMs: 50_000 }), "unclean");
  assert.equal(classifyEvent({ ...base, confidence: 1 }), "unclean");
});

test("first miss is yellow, second miss red, sure-but-wrong red at once", () => {
  const a = nextErrorState(null, "wrong")!;
  assert.equal(a.severity, "yellow");
  assert.equal(nextErrorState(a, "wrong")!.severity, "red");
  assert.equal(nextErrorState(null, "wrong", true)!.severity, "red");
});

test("no entry for a clean answer without history; guess and ego-trap create yellow", () => {
  assert.equal(nextErrorState(null, "clean"), null);
  assert.equal(nextErrorState(null, "guess")!.severity, "yellow");
  assert.equal(nextErrorState(null, "slow")!.severity, "yellow");
});

test("yellow resolves after 2 clean answers in a row, red needs 3, an unclean one resets", () => {
  let y = nextErrorState(null, "wrong")!;
  y = nextErrorState(y, "clean")!;
  assert.equal(y.resolved, false);
  y = nextErrorState(y, "unclean")!;
  assert.equal(y.cleanStreak, 0);
  y = nextErrorState(nextErrorState(y, "clean")!, "clean")!;
  assert.equal(y.severity, "green");
  assert.equal(y.resolved, true);
  let r: ErrState = nextErrorState(nextErrorState(null, "wrong")!, "wrong")!;
  r = nextErrorState(nextErrorState(r, "clean")!, "clean")!;
  assert.equal(r.resolved, false);
  r = nextErrorState(r, "clean")!;
  assert.equal(r.resolved, true);
});

test("a resolved entry missed again relapses to red", () => {
  const g: ErrState = { severity: "green", wrongCount: 1, cleanStreak: 2, resolved: true, relapsed: false };
  const x = nextErrorState(g, "wrong")!;
  assert.equal(x.severity, "red");
  assert.equal(x.relapsed, true);
  assert.equal(x.resolved, false);
});

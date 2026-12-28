import assert from "node:assert/strict";
import { test } from "node:test";
import { resumeIndex } from "../src/lib/resume";

test("a set reopens at the first open question from where it was left", () => {
  const ids = ["a", "b", "c", "d", "e"];
  const openExcept = (...done: string[]) => (q: string) => !done.includes(q);
  assert.equal(resumeIndex(ids, 0, openExcept()), 0);
  assert.equal(resumeIndex(ids, 2, openExcept("a", "b")), 2);
  assert.equal(resumeIndex(ids, 2, openExcept("a", "b", "c")), 3); // already answered: move on
  assert.equal(resumeIndex(ids, 5, openExcept("a", "c", "d", "e")), 1); // the end was reached, but one was skipped
  assert.equal(resumeIndex(ids, 5, () => false), 0); // finished: review from the start
});

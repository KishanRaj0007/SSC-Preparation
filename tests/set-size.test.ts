import assert from "node:assert/strict";
import { test } from "node:test";
import { countFor, MAX_SET, parseCount } from "../src/lib/set-size";

test("a typed question count: any whole number, empty = all, nonsense = fallback", () => {
  assert.equal(parseCount("17", 25), 17);
  assert.equal(parseCount("1", 25), 1);
  assert.equal(parseCount("", 25), MAX_SET);
  assert.equal(parseCount("all", 25), MAX_SET);
  assert.equal(parseCount("99999", 25), MAX_SET);
  assert.equal(parseCount("12.9", 25), 12);
  for (const bad of ["0", "-5", "abc"]) assert.equal(parseCount(bad, 25), 25);
  assert.equal(parseCount(null, 25), 25);
});

test("a tab's remembered count: null (all) is kept apart from never used", () => {
  assert.equal(countFor({}, "weak", 30), 30);
  assert.equal(countFor({ counts: { weak: null } }, "weak", 30), null);
  assert.equal(countFor({ counts: { weak: 7 } }, "weak", 30), 7);
});

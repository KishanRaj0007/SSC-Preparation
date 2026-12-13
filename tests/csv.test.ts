import assert from "node:assert/strict";
import { test } from "node:test";
import { toCsv } from "../src/lib/csv";

test("csv quotes commas/quotes/newlines and neutralises spreadsheet formulas", () => {
  const out = toCsv([{ a: 'x,"y"', b: "=HYPERLINK(1)", c: null, d: "line1\nline2" }]);
  const [head, row] = [out.split("\r\n")[0], out.slice(out.indexOf("\r\n") + 2)];
  assert.equal(head, "a,b,c,d");
  assert.equal(row, `"x,""y""",'=HYPERLINK(1),,"line1\nline2"`);
});

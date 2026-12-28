import { empty, summary, report, parse } from "./model.ts";
import test from "node:test";
import assert from "node:assert/strict";
test("requires a note for every defect", () => {
  const a = empty();
  assert.throws(() => report(a));
  a.forEach((r) => (r.value = "ok"));
  a[0].value = "issue";
  assert.equal(summary(a).ready, false);
  a[0].note = "Скол";
  assert.match(report(a), /Скол/);
});
test("draft validation", () => {
  assert.throws(() => parse("[]"));
  assert.deepEqual(parse(JSON.stringify(empty())), empty());
});

test("a blank comment cannot close a rejected item", () => {
  const a = empty();
  a.forEach((row) => (row.value = "ok"));
  a[0] = { note: "  ", value: "issue" };
  assert.equal(summary(a).ready, false);
  a[0].note = "x".repeat(2001);
  assert.throws(() => parse(JSON.stringify(a)));
});

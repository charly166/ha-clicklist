import test from "node:test";
import assert from "node:assert/strict";
import { stepQty, parseQty, formatQty, defaultQty } from "../../custom_components/clicklist/frontend/lib/stepper.js";

test("stepQty counts by the unit step and never reaches zero", () => {
  assert.equal(stepQty(1, 1, 1), 2);
  assert.equal(stepQty(1, -1, 1), 1);
  assert.equal(stepQty(500, 1, 100), 600);
  assert.equal(stepQty(500, -1, 100), 400);
  assert.equal(stepQty(1.5, -1, 0.5), 1);
  assert.equal(stepQty(0.5, -1, 0.5), 0.5);
  assert.equal(stepQty(50, -1, 100), 50);
});

test("stepQty avoids floating point noise", () => {
  assert.equal(stepQty(0.1, 1, 0.2), 0.3);
  assert.equal(stepQty(0.7, 1, 0.1), 0.8);
});

test("parseQty accepts comma and dot, rejects nonsense", () => {
  assert.equal(parseQty("1,5"), 1.5);
  assert.equal(parseQty(" 2.25 "), 2.25);
  for (const bad of ["", "abc", "0", "-3", "NaN"]) assert.equal(parseQty(bad), null, bad);
});

test("formatQty uses a decimal comma", () => {
  assert.equal(formatQty(1.5), "1,5");
  assert.equal(formatQty(3), "3");
});

test("defaultQty per unit", () => {
  assert.equal(defaultQty("pcs"), 1);
  assert.equal(defaultQty("g"), 500);
  assert.equal(defaultQty("kg"), 1);
  assert.equal(defaultQty("unknown"), 1);
});

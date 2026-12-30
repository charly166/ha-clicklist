import test from "node:test";
import assert from "node:assert/strict";
import { dueInfo } from "../../custom_components/clicklist/frontend/lib/due.js";

const t = { today: "heute", tomorrow: "morgen", overdue: "überfällig" };
const now = new Date(2026, 11, 30, 9, 0);

test("today, tomorrow, overdue and later", () => {
  assert.deepEqual(dueInfo("2026-12-30", false, t, "de", now), { cls: "soon", label: "heute" });
  assert.deepEqual(dueInfo("2026-12-30", true, t, "de", now), { cls: "", label: "heute" });
  assert.deepEqual(dueInfo("2026-12-31", false, t, "de", now), { cls: "", label: "morgen" });
  const over = dueInfo("2026-12-28", false, t, "de", now);
  assert.equal(over.cls, "over");
  assert.ok(over.label.startsWith("überfällig · "));
  assert.equal(dueInfo("2026-12-28", true, t, "de", now).cls, "");
  assert.equal(dueInfo("2027-01-09", false, t, "de", now).cls, "");
});

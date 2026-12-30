import test from "node:test";
import assert from "node:assert/strict";
import { applyQueue, buildView, isConnectionError } from "../../custom_components/clicklist/frontend/lib/queue.js";

const cats = [
  { id: "c1", type: "shopping", name: "Obst", sort: 0, default_key: "produce" },
  { id: "c2", type: "shopping", name: "Milch", sort: 1, default_key: "dairy" },
  { id: "c9", type: "shopping", name: "Sonstiges", sort: 2, default_key: "other" },
];
const item = (id, name, cat, extra = {}) => ({ id, list_id: "L", name, category_id: cat, qty: 1, unit_id: "pcs", checked: false, ...extra });
const snap = () => {
  const items = [item("a", "Apfel", "c1"), item("m", "Milch", "c2"), item("d", "Brot", "c9", { checked: true, checked_at: "2026-01-01T00:00:00Z" })];
  const list = { id: "L", type: "shopping", category_order: [] };
  return { lists: [{ ...list, view: buildView(list, items, cats) }], categories: cats, items };
};
const view = (s) => s.lists[0].view;

test("buildView groups by category order and separates done", () => {
  const v = view(snap());
  assert.deepEqual(v.groups.map((g) => g.category_id), ["c1", "c2"]);
  assert.deepEqual(v.done, ["d"]);
});

test("custom route order wins", () => {
  const s = snap();
  s.lists[0].category_order = ["c2"];
  const v = buildView(s.lists[0], s.items, cats);
  assert.deepEqual(v.groups.map((g) => g.category_id), ["c2", "c1"]);
});

test("check / uncheck / delete are applied locally", () => {
  const s = applyQueue(snap(), [{ op: "check", item_id: "a" }, { op: "uncheck", item_id: "d" }, { op: "delete", item_id: "m" }], "now");
  assert.deepEqual(view(s).groups.map((g) => g.item_ids), [["d"]]);
  assert.deepEqual(view(s).done, ["a"]);
});

test("offline add becomes a pending item in 'other' with parsed quantity", () => {
  const s = applyQueue(snap(), [{ op: "add", id: "x1", list_id: "L", text: "3 bananen" }], "now");
  const it = s.items.find((i) => i.id === "x1");
  assert.equal(it.pending, true);
  assert.equal(it.name, "Bananen");
  assert.equal(it.qty, 3);
  assert.equal(it.category_id, "c9");
});

test("add already confirmed by the server is not duplicated", () => {
  const base = snap();
  base.items.push(item("x1", "Bananen", "c1"));
  const s = applyQueue(base, [{ op: "add", id: "x1", list_id: "L", text: "Bananen" }], "now");
  assert.equal(s.items.filter((i) => i.id === "x1").length, 1);
});

test("clear_checked and update", () => {
  const s = applyQueue(snap(), [{ op: "clear_checked", list_id: "L" }, { op: "update", item_id: "a", qty: 4, note: "bio" }], "now");
  assert.equal(s.items.length, 2);
  assert.deepEqual(s.items.find((i) => i.id === "a").qty, 4);
  assert.equal(s.items.find((i) => i.id === "a").note, "bio");
});

test("empty queue returns the same snapshot object", () => {
  const s = snap();
  assert.equal(applyQueue(s, [], "now"), s);
});

test("connection error detection", () => {
  assert.ok(isConnectionError({ code: 3 }));
  assert.ok(isConnectionError(3));
  assert.ok(!isConnectionError({ code: "invalid", message: "x" }));
});

test("offline add uses the stepper hint when the text has no quantity", () => {
  const s = applyQueue(snap(), [{ op: "add", id: "h1", list_id: "L", text: "hackfleisch", hint_qty: 750, hint_unit: "g" }], "now");
  const it = s.items.find((i) => i.id === "h1");
  assert.deepEqual([it.qty, it.unit_id], [750, "g"]);
  const t = applyQueue(snap(), [{ op: "add", id: "h2", list_id: "L", text: "3 eier", hint_qty: 9, hint_unit: "kg" }], "now");
  const it2 = t.items.find((i) => i.id === "h2");
  assert.deepEqual([it2.qty, it2.unit_id], [3, "pcs"]);
});

test("offline add on a packing list ignores quantities, keeps the person and skips duplicates", () => {
  const base = snap();
  base.lists = [...base.lists, { id: "P", type: "packing", name: "Urlaub", category_order: [], hidden_categories: [] }];
  base.categories = [...base.categories, { id: "pc", type: "packing", default_key: "other", name: "Sonstiges", sort: 0 }];
  const s = applyQueue(base, [{ op: "add", id: "p1", list_id: "P", text: "3 Hemden", person: "Kinder", hint_qty: 5, hint_unit: "kg" }], "now");
  const it = s.items.find((i) => i.id === "p1");
  assert.deepEqual([it.name, it.qty, it.unit_id, it.person], ["3 Hemden", 1, "pcs", "Kinder"]);
  const t = applyQueue(s, [{ op: "add", id: "p2", list_id: "P", text: "3 hemden", person: "Kinder" }], "now");
  assert.equal(t.items.filter((i) => i.list_id === "P").length, 1);
});

test("offline reset_list unchecks all items of the list", () => {
  const base = snap();
  base.items = base.items.map((i) => ({ ...i, checked: true, checked_at: "t" }));
  const s = applyQueue(base, [{ op: "reset_list", list_id: "L" }], "now");
  assert.ok(s.items.filter((i) => i.list_id === "L").every((i) => !i.checked));
});

test("todo view sorts by due date, then priority, then name", () => {
  const base = snap();
  base.lists = [{ id: "T", type: "todo", name: "T", category_order: [], hidden_categories: [] }];
  base.categories = [{ id: "tc", type: "todo", default_key: "other", name: "Sonstiges", sort: 0 }];
  const mk = (id, name, due, priority) => ({ id, list_id: "T", name, category_id: "tc", due, priority, checked: false });
  base.items = [mk("1", "Zeta", null, "normal"), mk("2", "Beta", "2027-03-01", "low"), mk("3", "Alpha", "2027-03-01", "high"),
    mk("4", "Gamma", "2027-01-01", "normal"), mk("5", "Alef", null, "high")];
  const s = applyQueue(base, [{ op: "reset_list", list_id: "T" }], "now");
  assert.deepEqual(s.lists[0].view.groups[0].item_ids, ["4", "3", "2", "5", "1"]);
});

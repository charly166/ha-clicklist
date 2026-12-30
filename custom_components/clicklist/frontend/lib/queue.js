/* Client-Logik für Offline-Betrieb: Operationen lokal „darüberlegen" und die Ansicht neu bauen.
   Reine Funktionen ohne DOM → mit `node --test` testbar. */

export function sequence(list, categories) {
  const cats = categories.filter((c) => c.type === list.type);
  const byId = Object.fromEntries(cats.map((c) => [c.id, c]));
  const first = (list.category_order || []).filter((id) => byId[id]).map((id) => byId[id]);
  const rest = cats
    .filter((c) => !first.includes(c))
    .sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name));
  return [...first, ...rest];
}

const PRIO = { high: 0, normal: 1, low: 2 };

/** Wie core/sorting.py: To-dos nach Fälligkeit, Priorität, Name; sonst nach Name. */
export function itemCompare(type) {
  if (type !== "todo") return (a, b) => a.name.localeCompare(b.name);
  return (a, b) => (!a.due - !b.due) || (a.due || "").localeCompare(b.due || "")
    || ((PRIO[a.priority] ?? 1) - (PRIO[b.priority] ?? 1)) || a.name.localeCompare(b.name);
}

export function buildView(list, items, categories) {
  const own = items.filter((i) => i.list_id === list.id);
  const byCat = {};
  for (const it of own.filter((i) => !i.checked)) (byCat[it.category_id] ||= []).push(it);
  const groups = sequence(list, categories)
    .filter((c) => byCat[c.id])
    .map((c) => ({
      category_id: c.id,
      item_ids: byCat[c.id].sort(itemCompare(list.type)).map((i) => i.id),
    }));
  const done = own
    .filter((i) => i.checked)
    .sort((a, b) => (b.checked_at || "").localeCompare(a.checked_at || ""))
    .map((i) => i.id);
  return { groups, done };
}

const QTY_PREFIX = /^(\d+(?:[.,]\d+)?)\s*(?:x|×)?\s+(.+)$/i;

function pendingItem(snap, op, nowIso) {
  const list = snap.lists.find((l) => l.id === op.list_id);
  if (!list) return null;
  const cats = snap.categories.filter((c) => c.type === list.type);
  const other = cats.find((c) => c.default_key === "other") || cats[cats.length - 1];
  let name = String(op.text || "").trim();
  let qty = op.qty ?? 1;
  const shopping = list.type === "shopping";
  const m = shopping ? QTY_PREFIX.exec(name) : null;
  let unit = op.unit_id;
  if (!shopping) { qty = 1; unit = "pcs"; }
  else if (m) { qty = op.qty ?? parseFloat(m[1].replace(",", ".")); name = m[2]; }
  else if (op.hint_qty != null && op.hint_unit) { qty = op.qty ?? op.hint_qty; unit = unit || op.hint_unit; }
  if (!name) return null;
  if (!shopping && snap.items.some((i) => i.list_id === list.id && !i.checked && i.name.toLowerCase() === name.toLowerCase()
    && (i.person || null) === (op.person || null))) return null;
  return {
    id: op.id, list_id: list.id, name: name[0].toUpperCase() + name.slice(1), category_id: op.category_id || other?.id,
    qty, unit_id: unit || "pcs", product_id: null, note: op.note || null, person: op.person || null, due: op.due || null, priority: op.priority || "normal", checked: false,
    added_at: nowIso, checked_at: null, pending: true,
  };
}

/** Legt die noch nicht bestätigten Operationen lokal über den Server-Zustand. */
export function applyQueue(snap, queue, nowIso) {
  if (!snap || !queue.length) return snap;
  let items = snap.items.map((i) => ({ ...i }));
  for (const op of queue) {
    switch (op.op) {
      case "add": {
        if (items.some((i) => i.id === op.id)) break;
        const it = pendingItem(snap, op, nowIso);
        if (it) items.push(it);
        break;
      }
      case "check":
        items.filter((i) => i.id === op.item_id).forEach((i) => { i.checked = true; i.checked_at = nowIso; });
        break;
      case "uncheck":
        items.filter((i) => i.id === op.item_id).forEach((i) => { i.checked = false; i.checked_at = null; });
        break;
      case "delete":
        items = items.filter((i) => i.id !== op.item_id);
        break;
      case "reset_list":
        items.filter((i) => i.list_id === op.list_id && i.checked).forEach((i) => { i.checked = false; i.checked_at = null; });
        break;
      case "clear_checked":
        items = items.filter((i) => !(i.list_id === op.list_id && i.checked));
        break;
      case "update":
        items.filter((i) => i.id === op.item_id).forEach((i) => {
          for (const k of ["qty", "unit_id", "category_id", "note", "name", "person", "due", "priority"]) if (k in op) i[k] = op[k] || (k === "note" ? null : i[k]);
        });
        break;
    }
  }
  const lists = snap.lists.map((l) => ({ ...l, view: buildView(l, items, snap.categories) }));
  return { ...snap, items, lists };
}

export function isConnectionError(err) {
  if (!err) return false;
  if (err.code === 3 || err.code === "connection_lost" || err.name === "TimeoutError") return true;
  return typeof err === "number" || err instanceof TypeError;
}

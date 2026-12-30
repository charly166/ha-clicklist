/* HA ClickList – Dashboard-Card
   type: custom:clicklist-card
   list: Einkaufsliste      # Name oder ID der Liste (Standard: erste Liste)
   title: Einkauf           # optional
   show_done: false         # erledigte Artikel anzeigen
*/

import { createStepper, STEPPER_CSS } from "./lib/stepper.js";
import { dueInfo } from "./lib/due.js";

const I18N = {
  de: { add_ph: "Artikel hinzufügen …", add: "+", done: "Erledigt", empty: "Die Liste ist leer.", reset: "Zurücksetzen", packed: "gepackt", done_n: "erledigt", clear_done: "Erledigte löschen", no_person: "– niemand –", exists: "Steht schon auf der Liste", today: "heute", tomorrow: "morgen", overdue: "überfällig", prios: { high: "Hoch", normal: "Normal", low: "Niedrig" }, add_ph_other: "Gegenstand hinzufügen …", add_ph_todo: "Aufgabe hinzufügen …", missing: "Liste nicht gefunden:", loading: "Lädt …", list: "Liste (Name oder ID)", title: "Titel", show_done: "Erledigte anzeigen", units: { pcs: "Stk.", pack: "Pck.", g: "g", kg: "kg", ml: "ml", l: "l" } },
  en: { add_ph: "Add item …", add: "+", done: "Done", empty: "The list is empty.", reset: "Reset", packed: "packed", done_n: "done", clear_done: "Clear done", no_person: "– nobody –", exists: "Already on the list", today: "today", tomorrow: "tomorrow", overdue: "overdue", prios: { high: "High", normal: "Normal", low: "Low" }, add_ph_other: "Add item …", add_ph_todo: "Add task …", missing: "List not found:", loading: "Loading …", list: "List (name or ID)", title: "Title", show_done: "Show done items", units: { pcs: "pcs", pack: "pack", g: "g", kg: "kg", ml: "ml", l: "l" } },
};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (q) => String(Math.round(q * 1000) / 1000).replace(".", ",");

const STYLE = `
${STEPPER_CSS}
[hidden] { display:none !important; }
ha-card { padding-bottom:8px; overflow:hidden; }
.head { padding:14px 16px 4px; font-size:18px; font-weight:500; }
.add { display:flex; gap:8px; padding:8px 12px; flex-wrap:wrap; align-items:center; }
.add input { flex:1 1 140px; min-width:0; font-size:15px; padding:9px 12px; border-radius:10px; border:1px solid var(--divider-color); background:var(--card-background-color); color:var(--primary-text-color); }
.add button { border:none; border-radius:10px; width:44px; font-size:22px; cursor:pointer; background:var(--primary-color); color:var(--text-primary-color,#fff); }
.ghead { margin:8px 12px 0; padding:4px 10px; font-size:12px; font-weight:600; border-left:4px solid var(--c); background:color-mix(in srgb, var(--c) 20%, transparent); border-radius:6px 6px 0 0; }
.row { display:flex; align-items:center; gap:12px; margin:0 12px; padding:9px 10px; border-left:4px solid var(--c); border-bottom:1px solid var(--divider-color); cursor:pointer; }
.chk { width:24px; height:24px; border-radius:50%; border:2px solid var(--c); background:none; padding:0; flex:none; cursor:pointer; color:#fff; font-size:14px; line-height:1; }
.done .chk { background:var(--c); }
.done .name { text-decoration:line-through; opacity:.55; }
.name { flex:1; min-width:0; overflow-wrap:anywhere; }
.qty { font-size:12px; background:var(--secondary-background-color); border-radius:10px; padding:2px 8px; white-space:nowrap; }
.toggle { margin:10px 16px 2px; font-size:13px; opacity:.75; cursor:pointer; }
.add select, .add input[type=date] { font-size:14px; padding:8px 6px; border-radius:10px; border:1px solid var(--divider-color); background:var(--card-background-color); color:var(--primary-text-color); max-width:120px; }
.add input[type=date] { flex:0 0 auto; }
.who, .dueb { font-size:12px; border-radius:10px; padding:2px 8px; white-space:nowrap; background:var(--secondary-background-color); }
.dueb.over { background:var(--error-color,#db4437); color:#fff; }
.dueb.soon { background:var(--warning-color,#f5a623); color:#000; }
.prio-high { color:var(--error-color,#db4437); font-weight:700; margin-right:4px; }
.prio-low { opacity:.6; margin-right:4px; }
.progress { height:6px; margin:8px 12px 2px; border-radius:3px; background:var(--secondary-background-color); overflow:hidden; }
.progress div { height:100%; background:var(--success-color,#43a047); }
.pcount { margin:0 12px; font-size:12px; opacity:.7; text-align:right; }
.toggle { display:flex; justify-content:space-between; align-items:center; }
.toggle button { border:none; border-radius:8px; padding:3px 10px; cursor:pointer; background:var(--secondary-background-color); color:var(--primary-text-color); font-size:12px; }
.msg { padding:16px; text-align:center; opacity:.65; }
`;

class ClickListCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._snap = null;
    this._doneOpen = false;
  }

  static getConfigElement() { return document.createElement("clicklist-card-editor"); }
  static getStubConfig() { return { list: "" }; }

  setConfig(config) {
    this._config = { show_done: false, ...config };
    this._doneOpen = !!this._config.show_done;
    this._render();
  }
  getCardSize() { return 4; }

  set hass(hass) {
    this._hass = hass;
    if (!this._sub && !this._subscribing) this._subscribe();
  }
  connectedCallback() { if (this._hass && !this._sub && !this._subscribing) this._subscribe(); }
  disconnectedCallback() { if (this._sub) { this._sub(); this._sub = null; } }

  get t() { return I18N[(this._hass?.language || "en").startsWith("de") ? "de" : "en"]; }

  async _subscribe() {
    this._subscribing = true;
    try {
      this._sub = await this._hass.connection.subscribeMessage((snap) => { this._snap = snap; this._render(); }, { type: "clicklist/subscribe" });
    } catch (err) {
      console.error("ClickList card: subscribe failed", err);
    } finally { this._subscribing = false; }
  }

  _list() {
    const lists = this._snap?.lists || [];
    const want = String(this._config?.list || "").trim().toLowerCase();
    if (!want) return lists[0];
    return lists.find((l) => l.id === this._config.list || l.name.toLowerCase() === want);
  }

  async _apply(ops) {
    try {
      const res = await this._hass.callWS({ type: "clicklist/apply", ops });
      const bad = res.results.find((r) => !r.ok);
      if (bad) this._toast(bad.error);
      else if (res.results.some((r) => r.exists)) this._toast(this.t.exists);
    } catch (err) { this._toast(err.message || String(err)); }
  }
  _toast(message) { this.dispatchEvent(new CustomEvent("hass-notification", { bubbles: true, composed: true, detail: { message } })); }

  _render() {
    if (!this._config) return;
    const t = this.t, root = this.shadowRoot;
    if (!root.querySelector("ha-card")) {
      root.innerHTML = `<style>${STYLE}</style><ha-card><div class="head" id="head" hidden></div>
        <div class="add"><input id="in" type="text" autocomplete="off" enterkeyhint="done"><select id="person" hidden></select><input type="date" id="due" hidden><select id="prio" hidden></select><span id="slot"></span><button id="btn">+</button></div><div id="body"></div></ha-card>`;
      const input = root.querySelector("#in");
      this._stepper = createStepper(document, { onSubmit: () => submit() });
      root.querySelector("#slot").replaceWith(this._stepper.el);
      this._known = false;
      const submit = () => {
        const text = input.value.trim(), list = this._list();
        if (!text || !list) return;
        input.value = "";
        const op = { op: "add", list_id: list.id, text };
        const st = this._stepper.get();
        if (list.type === "shopping" && (st.touched || this._known)) { op.hint_qty = st.qty; op.hint_unit = st.unit; }
        const person = root.querySelector("#person"), due = root.querySelector("#due"), prio = root.querySelector("#prio");
        if (list.type !== "shopping" && !person.hidden && person.value) op.person = person.value;
        if (list.type === "todo") {
          if (due.value) op.due = due.value;
          if (prio.value !== "normal") op.priority = prio.value;
          due.value = ""; prio.value = "normal";
        }
        this._stepper.reset(); this._known = false;
        this._apply([op]);
      };
      input.addEventListener("input", () => this._onInput(input.value.trim()));
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
      root.querySelector("#btn").addEventListener("click", submit);
      root.querySelector("#body").addEventListener("click", (e) => this._click(e));
    }
    if (this._snap) {
      const key = JSON.stringify(this._snap.units) + (this._hass?.language || "");
      if (key !== this._unitsKey) { this._unitsKey = key; this._stepper.setUnits(this._snap.units, (u) => t.units[u] || u); }
    }
    const body = root.querySelector("#body");
    if (!this._snap) { body.innerHTML = `<div class="msg">${t.loading}</div>`; return; }
    const list = this._list();
    const head = root.querySelector("#head");
    head.hidden = !(this._config.title || list);
    head.textContent = this._config.title || list?.name || "";
    if (!list) { body.innerHTML = `<div class="msg">${t.missing} ${esc(this._config.list)}</div>`; return; }
    const shopping = list.type === "shopping", isTodo = list.type === "todo", persons = list.persons || [];
    root.querySelector("#in").placeholder = shopping ? t.add_ph : isTodo ? t.add_ph_todo : t.add_ph_other;
    this._stepper.el.hidden = !shopping;
    const sel = root.querySelector("#person"), keep = sel.value;
    sel.hidden = shopping || !persons.length;
    sel.innerHTML = `<option value="">${esc(t.no_person)}</option>` + persons.map((p) => `<option ${p === keep ? "selected" : ""}>${esc(p)}</option>`).join("");
    root.querySelector("#due").hidden = !isTodo;
    const prio = root.querySelector("#prio");
    prio.hidden = !isTodo;
    if (!prio.options.length || this._prioLang !== (this._hass?.language || "")) {
      this._prioLang = this._hass?.language || "";
      prio.innerHTML = ["normal", "high", "low"].map((k) => `<option value="${k}">${esc(t.prios[k])}</option>`).join("");
    }

    const cats = Object.fromEntries(this._snap.categories.map((c) => [c.id, c]));
    const items = Object.fromEntries(this._snap.items.map((i) => [i.id, i]));
    const dueB = (it) => {
      if (!it.due) return "";
      const { cls, label } = dueInfo(it.due, it.checked, t, this._hass?.language);
      return `<span class="dueb ${cls}">${esc(label)}</span>`;
    };
    const row = (it, done) => {
      const q = (it.qty === 1 && it.unit_id === "pcs") || !shopping ? "" : `<span class="qty">${fmt(it.qty)} ${esc(t.units[it.unit_id] || it.unit_id)}</span>`;
      return `<div class="row ${done ? "done" : ""}" style="--c:${cats[it.category_id]?.color || "#9E9E9E"}" data-id="${it.id}" data-done="${done ? 1 : 0}">
        <button class="chk">${done ? "✓" : ""}</button><div class="name">${it.priority === "high" ? `<span class="prio-high">!</span>` : it.priority === "low" ? `<span class="prio-low">↓</span>` : ""}${esc(it.name)}</div>${dueB(it)}${it.person ? `<span class="who">${esc(it.person)}</span>` : ""}${q}</div>`;
    };
    let html = "";
    if (!shopping) {
      const total = list.view.done.length + list.view.groups.reduce((n, g) => n + g.item_ids.length, 0);
      const pct = total ? Math.round((list.view.done.length / total) * 100) : 0;
      html += `<div class="progress"><div style="width:${pct}%"></div></div><div class="pcount">${list.view.done.length} / ${total} ${esc(isTodo ? t.done_n : t.packed)}</div>`;
    }
    for (const g of list.view.groups) {
      html += `<div class="ghead" style="--c:${cats[g.category_id]?.color || "#9E9E9E"}">${esc(cats[g.category_id]?.name || "")}</div>`;
      html += g.item_ids.map((id) => items[id]).filter(Boolean).map((it) => row(it, false)).join("");
    }
    if (!list.view.groups.length) html += `<div class="msg">${t.empty}</div>`;
    if (list.view.done.length) {
      const action = shopping ? "" : isTodo ? (this._doneOpen ? `<button data-clear>${esc(t.clear_done)}</button>` : "") : `<button data-reset>${esc(t.reset)}</button>`;
      html += `<div class="toggle" data-toggle><span>${this._doneOpen ? "▾" : "▸"} ${t.done} (${list.view.done.length})</span>${action}</div>`;
      if (this._doneOpen) html += list.view.done.map((id) => items[id]).filter(Boolean).map((it) => row(it, true)).join("");
    }
    body.innerHTML = html;
  }

  _onInput(text) {
    clearTimeout(this._suggTimer);
    const list = this._list();
    if (!text || !list) {
      if (!this._stepper.get().touched) { this._stepper.reset(); this._known = false; }
      return;
    }
    this._suggTimer = setTimeout(async () => {
      const q = text.replace(/^\d+(?:[.,]\d+)?\s*(?:x|×|stk|g|kg|ml|l)?\s+/i, "");
      if (!q) return;
      try {
        const res = await this._hass.callWS({ type: "clicklist/suggest", list_id: list.id, prefix: q });
        if (this.shadowRoot.querySelector("#in").value.trim() !== text) return;
        const exact = res.suggestions.find((s) => s.name.toLowerCase() === q.toLowerCase());
        if (exact && !this._stepper.get().touched) { this._stepper.set(exact.default_qty, exact.unit_id, false); this._known = true; }
        else if (!exact && !this._stepper.get().touched && this._known) { this._stepper.reset(); this._known = false; }
      } catch (_) { /* optional */ }
    }, 150);
  }

  _click(e) {
    const list = this._list();
    if (e.target.closest("[data-reset]")) { this._apply([{ op: "reset_list", list_id: list.id }]); return; }
    if (e.target.closest("[data-clear]")) { this._apply([{ op: "clear_checked", list_id: list.id }]); return; }
    if (e.target.closest("[data-toggle]")) { this._doneOpen = !this._doneOpen; this._render(); return; }
    const row = e.target.closest("[data-id]");
    if (row) this._apply([{ op: row.dataset.done === "1" ? "uncheck" : "check", item_id: row.dataset.id }]);
  }
}

class ClickListCardEditor extends HTMLElement {
  setConfig(config) { this._config = config; this._render(); }
  set hass(hass) { this._hass = hass; if (this._form) this._form.hass = hass; }
  _render() {
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (e) =>
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: e.detail.value }, bubbles: true, composed: true })));
      this.appendChild(this._form);
    }
    const t = I18N[(this._hass?.language || "en").startsWith("de") ? "de" : "en"];
    this._form.hass = this._hass;
    this._form.data = this._config;
    this._form.schema = [
      { name: "list", selector: { text: {} } },
      { name: "title", selector: { text: {} } },
      { name: "show_done", selector: { boolean: {} } },
    ];
    this._form.computeLabel = (s) => t[s.name] || s.name;
  }
}

customElements.define("clicklist-card", ClickListCard);
customElements.define("clicklist-card-editor", ClickListCardEditor);
window.customCards = window.customCards || [];
window.customCards.push({ type: "clicklist-card", name: "HA ClickList", description: "Einkaufsliste / shopping list from HA ClickList", preview: false });

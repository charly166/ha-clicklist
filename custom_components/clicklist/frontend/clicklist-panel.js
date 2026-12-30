/* HA ClickList – Sidebar-Panel (Vanilla Web Component, kein Build-Schritt) */

const I18N = {
  de: {
    title: "ClickList", add_ph: "Artikel hinzufügen … z. B. 3 Bananen, 500 g Hack", add: "Hinzufügen",
    frequent: "Häufig", done: "Erledigt", clear_done: "Erledigte löschen", empty: "Die Liste ist leer.",
    settings: "Einstellungen", back: "Zurück", new_list: "Neue Liste", list_name: "Name der Liste",
    lists: "Listen", categories: "Kategorien", add_category: "Kategorie hinzufügen", cat_name: "Name",
    restore: "Standards wiederherstellen", delete: "Löschen", save: "Speichern", cancel: "Abbrechen",
    qty: "Menge", unit: "Einheit", category: "Kategorie", note: "Notiz", name: "Name",
    learn: "Für künftige Einkäufe merken", cleanup: "Erledigte entfernen nach (Tage, 0 = nie)",
    admin_only: "Einstellungen können nur Administratoren ändern.", confirm_list: "Liste samt Einträgen löschen?",
    confirm_cat: "Kategorie löschen? Produkte wandern nach „Sonstiges“.", edit: "Eintrag bearbeiten",
    loading: "Lädt …", conn_lost: "Verbindung unterbrochen …", shopping: "Einkauf", packing: "Packliste", todo: "To-do",
    units: { pcs: "Stück", pack: "Packung", g: "g", kg: "kg", ml: "ml", l: "l" },
    up: "Nach oben", down: "Nach unten", menu: "Menü", new_list_title: "Neue Liste anlegen",
    route: "Laufweg", route_hint: "Reihenfolge der Kategorien in dieser Liste (z. B. wie im Laden)", route_reset: "Standardreihenfolge",
    backup: "Sicherung", export: "Sicherung herunterladen", import: "Sicherung einspielen", import_confirm: "Alle aktuellen Daten werden ersetzt. Fortfahren?", imported: "Sicherung eingespielt", merged: "Menge zu vorhandenem Eintrag addiert", reopened: "Eintrag wieder auf die Liste gesetzt",
  },
  en: {
    title: "ClickList", add_ph: "Add item … e.g. 3 bananas, 500 g mince", add: "Add",
    frequent: "Frequent", done: "Done", clear_done: "Clear done", empty: "The list is empty.",
    settings: "Settings", back: "Back", new_list: "New list", list_name: "List name",
    lists: "Lists", categories: "Categories", add_category: "Add category", cat_name: "Name",
    restore: "Restore defaults", delete: "Delete", save: "Save", cancel: "Cancel",
    qty: "Quantity", unit: "Unit", category: "Category", note: "Note", name: "Name",
    learn: "Remember for next time", cleanup: "Remove done items after (days, 0 = never)",
    admin_only: "Only administrators can change settings.", confirm_list: "Delete list and all its items?",
    confirm_cat: "Delete category? Products move to “Other”.", edit: "Edit item",
    loading: "Loading …", conn_lost: "Connection lost …", shopping: "Shopping", packing: "Packing", todo: "To-do",
    units: { pcs: "pcs", pack: "pack", g: "g", kg: "kg", ml: "ml", l: "l" },
    up: "Move up", down: "Move down", menu: "Menu", new_list_title: "Create new list",
    route: "Store route", route_hint: "Order of categories in this list (e.g. as in the store)", route_reset: "Default order",
    backup: "Backup", export: "Download backup", import: "Restore backup", import_confirm: "All current data will be replaced. Continue?", imported: "Backup restored", merged: "Quantity added to existing item", reopened: "Item put back on the list",
  },
};

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtQty = (q) => String(Math.round(q * 1000) / 1000).replace(".", ",");

const STYLE = `
:host { display:block; height:100%; background:var(--primary-background-color); color:var(--primary-text-color); font-family:var(--paper-font-body1_-_font-family, Roboto, sans-serif); }
* { box-sizing:border-box; }
[hidden] { display:none !important; }
.wrap { max-width:720px; margin:0 auto; padding:0 12px 80px; }
header { position:sticky; top:0; z-index:3; background:var(--app-header-background-color, var(--primary-color)); color:var(--app-header-text-color, #fff); display:flex; align-items:center; gap:8px; padding:8px 12px; }
header h1 { font-size:20px; font-weight:500; margin:0; flex:1; }
header button { background:none; border:none; color:inherit; font-size:22px; cursor:pointer; padding:6px 8px; border-radius:8px; }
header button:hover { background:rgba(255,255,255,.15); }
.tabs { display:flex; gap:6px; overflow-x:auto; padding:10px 0 4px; }
.tab { border:1px solid var(--divider-color); background:var(--card-background-color); color:var(--primary-text-color); padding:6px 14px; border-radius:18px; cursor:pointer; white-space:nowrap; font-size:14px; }
.tab.active { background:var(--primary-color); color:var(--text-primary-color,#fff); border-color:var(--primary-color); }
.addbar { position:relative; margin:10px 0 6px; display:flex; gap:8px; }
.addbar input { flex:1; min-width:0; font-size:16px; padding:12px 14px; border-radius:10px; border:1px solid var(--divider-color); background:var(--card-background-color); color:var(--primary-text-color); }
.btn { border:none; border-radius:10px; padding:10px 16px; font-size:15px; cursor:pointer; background:var(--primary-color); color:var(--text-primary-color,#fff); }
.btn.secondary { background:var(--secondary-background-color); color:var(--primary-text-color); }
.btn.danger { background:var(--error-color,#db4437); color:#fff; }
.btn.small { padding:6px 10px; font-size:13px; }
.sugg { position:absolute; top:100%; left:0; right:60px; z-index:5; background:var(--card-background-color); border:1px solid var(--divider-color); border-radius:10px; box-shadow:0 4px 12px rgba(0,0,0,.25); overflow:hidden; }
.sugg div { padding:10px 14px; cursor:pointer; display:flex; align-items:center; gap:8px; }
.sugg div:hover { background:var(--secondary-background-color); }
.dot { width:10px; height:10px; border-radius:50%; flex:none; }
.chips { display:flex; gap:6px; flex-wrap:wrap; margin:6px 0 10px; }
.chip { border:1px solid var(--divider-color); border-left-width:4px; background:var(--card-background-color); color:var(--primary-text-color); border-radius:14px; padding:4px 10px; font-size:13px; cursor:pointer; }
.group { margin:14px 0 4px; }
.ghead { display:flex; align-items:center; gap:8px; padding:6px 10px; border-radius:8px 8px 0 0; font-weight:600; font-size:14px; background:color-mix(in srgb, var(--c) 22%, transparent); border-left:5px solid var(--c); }
.row { display:flex; align-items:center; gap:12px; padding:10px 10px; background:var(--card-background-color); border-bottom:1px solid var(--divider-color); border-left:5px solid var(--c); cursor:pointer; }
.row:last-child { border-radius:0 0 8px 8px; }
.chk { width:26px; height:26px; border-radius:50%; border:2px solid var(--c); background:none; flex:none; cursor:pointer; padding:0; color:#fff; font-size:15px; line-height:1; }
.row.done .chk { background:var(--c); }
.row.done .name { text-decoration:line-through; opacity:.55; }
.name { flex:1; min-width:0; font-size:16px; overflow-wrap:anywhere; }
.note { display:block; font-size:12px; opacity:.65; }
.qty { background:var(--secondary-background-color); border-radius:12px; padding:2px 10px; font-size:13px; white-space:nowrap; }
.donehead { display:flex; align-items:center; justify-content:space-between; margin:20px 0 6px; font-weight:600; opacity:.8; cursor:pointer; }
.empty { text-align:center; opacity:.6; padding:40px 0; }
.card { background:var(--card-background-color); border-radius:12px; padding:14px; margin:12px 0; }
.card h2 { margin:0 0 10px; font-size:16px; }
.line { display:flex; align-items:center; gap:8px; margin:6px 0; flex-wrap:wrap; }
.line input[type=text], .line input[type=number], .line select, .modal input, .modal select { font-size:15px; padding:8px 10px; border-radius:8px; border:1px solid var(--divider-color); background:var(--primary-background-color); color:var(--primary-text-color); min-width:0; }
.line input[type=text] { flex:1; }
.line input[type=color] { width:38px; height:34px; border:none; background:none; padding:0; }
.icon { background:none; border:none; cursor:pointer; font-size:18px; color:var(--primary-text-color); padding:4px 6px; border-radius:6px; }
.icon:hover { background:var(--secondary-background-color); }
.overlay { position:fixed; inset:0; background:rgba(0,0,0,.5); z-index:20; display:flex; align-items:center; justify-content:center; padding:12px; }
.modal { background:var(--card-background-color); border-radius:14px; padding:18px; width:100%; max-width:420px; max-height:92vh; overflow:auto; }
.modal h2 { margin:0 0 12px; font-size:18px; }
.modal label { display:block; margin:10px 0 4px; font-size:13px; opacity:.75; }
.modal input[type=text], .modal input[type=number], .modal select { width:100%; }
.modal .buttons { display:flex; gap:8px; margin-top:16px; justify-content:flex-end; }
.modal .check { display:flex; align-items:center; gap:8px; margin-top:12px; font-size:14px; }
.modal .check input { width:auto; }
.hint { font-size:12px; opacity:.65; margin-bottom:6px; }
.status { text-align:center; padding:6px; font-size:13px; background:var(--warning-color,#f5a623); color:#000; }
`;

class ClickListPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._snap = null;
    this._view = "list";
    this._doneOpen = false;
    this._listId = localStorage.getItem("clicklist.list");
    this._unsub = null;
    this._offline = false;
    this._suggTimer = null;
    this._built = false;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._built) this._build();
    if (!this._unsub && !this._subscribing) this._subscribe();
  }
  set narrow(v) { this._narrow = v; if (this._built) this._renderHeader(); }
  set panel(_p) {}

  connectedCallback() { if (this._hass && !this._unsub && !this._subscribing) this._subscribe(); }
  disconnectedCallback() { if (this._unsub) { this._unsub(); this._unsub = null; } }

  get t() { return I18N[(this._hass?.language || "en").startsWith("de") ? "de" : "en"]; }

  async _subscribe() {
    this._subscribing = true;
    try {
      this._unsub = await this._hass.connection.subscribeMessage((snap) => {
        this._offline = false;
        this._snap = snap;
        this._render();
      }, { type: "clicklist/subscribe" });
    } catch (err) {
      console.error("ClickList: subscribe failed", err);
    } finally {
      this._subscribing = false;
    }
  }

  _build() {
    this._built = true;
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
      <header></header>
      <div id="status"></div>
      <div class="wrap">
        <div class="tabs" id="tabs"></div>
        <div id="addzone">
          <div class="addbar"><input id="add" type="text" autocomplete="off" enterkeyhint="done"><button class="btn" id="addbtn"></button><div class="sugg" id="sugg" hidden></div></div>
          <div class="chips" id="chips"></div>
        </div>
        <div id="content"></div>
      </div>
      <div id="modal"></div>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    const input = $("#add");
    input.addEventListener("input", () => this._onInput());
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); this._addFromInput(); } if (e.key === "Escape") this._hideSugg(); });
    input.addEventListener("blur", () => setTimeout(() => this._hideSugg(), 150));
    $("#addbtn").addEventListener("click", () => this._addFromInput());
    $("#sugg").addEventListener("mousedown", (e) => e.preventDefault());
    $("#sugg").addEventListener("click", (e) => {
      const el = e.target.closest("[data-name]");
      if (!el) return;
      input.value = el.dataset.name; this._hideSugg(); input.focus();
    });
    $("#chips").addEventListener("click", (e) => {
      const el = e.target.closest("[data-name]");
      if (el) this._apply([{ op: "add", list_id: this._list()?.id, text: el.dataset.name }]);
    });
    $("#tabs").addEventListener("click", (e) => {
      const el = e.target.closest("[data-list]");
      if (el) { this._listId = el.dataset.list; localStorage.setItem("clicklist.list", this._listId); this._render(); }
    });
    $("#content").addEventListener("click", (e) => this._onContentClick(e));
    this._renderHeader();
  }

  // ---------- Helpers ----------
  _list() {
    const lists = this._snap?.lists || [];
    return lists.find((l) => l.id === this._listId) || lists[0];
  }
  _cats() { return Object.fromEntries((this._snap?.categories || []).map((c) => [c.id, c])); }
  _items() { return Object.fromEntries((this._snap?.items || []).map((i) => [i.id, i])); }
  _unitLabel(id) { return this.t.units[id] || id; }
  _typeLabel(type) { return this.t[type] || type; }

  async _apply(ops) {
    try {
      const res = await this._hass.callWS({ type: "clicklist/apply", ops });
      const bad = res.results.find((r) => !r.ok);
      if (bad) this._toast(bad.error);
      else if (res.results.some((r) => r.merged)) this._toast(this.t.merged);
      else if (res.results.some((r) => r.reopened)) this._toast(this.t.reopened);
      return res.results;
    } catch (err) {
      this._toast(err.message || String(err));
    }
  }
  async _manage(action, data = {}) {
    try { return await this._hass.callWS({ type: "clicklist/manage", action, data }); }
    catch (err) { this._toast(err.message || String(err)); }
  }
  _toast(message) {
    this.dispatchEvent(new CustomEvent("hass-notification", { bubbles: true, composed: true, detail: { message } }));
  }

  // ---------- Header / Rendering ----------
  _renderHeader() {
    const h = this.shadowRoot.querySelector("header");
    const t = this.t;
    h.innerHTML = `${this._narrow ? `<button id="menu" title="${t.menu}">☰</button>` : ""}
      <h1>${this._view === "settings" ? esc(t.settings) : esc(t.title)}</h1>
      <button id="toggle" title="${this._view === "settings" ? t.back : t.settings}">${this._view === "settings" ? "✕" : "⚙"}</button>`;
    h.querySelector("#menu")?.addEventListener("click", () =>
      this.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true })));
    h.querySelector("#toggle").addEventListener("click", () => {
      this._view = this._view === "settings" ? "list" : "settings";
      this._renderHeader(); this._render();
    });
  }

  _render() {
    const $ = (s) => this.shadowRoot.querySelector(s);
    const t = this.t;
    $("#add").placeholder = t.add_ph;
    $("#addbtn").textContent = t.add;
    if (!this._snap) { $("#content").innerHTML = `<div class="empty">${t.loading}</div>`; return; }
    const settings = this._view === "settings";
    $("#addzone").hidden = settings;
    $("#tabs").hidden = settings;
    if (settings) { $("#content").innerHTML = this._settingsHtml(); this._bindSettings(); return; }

    const lists = this._snap.lists;
    const list = this._list();
    $("#tabs").innerHTML = lists.map((l) =>
      `<button class="tab ${list && l.id === list.id ? "active" : ""}" data-list="${l.id}">${esc(l.name)}</button>`).join("");
    if (!list) { $("#content").innerHTML = `<div class="empty">${t.empty}</div>`; return; }
    this._listId = list.id;
    const cats = this._cats(), items = this._items();

    $("#chips").innerHTML = (list.frequent || []).length
      ? (list.frequent).map((p) => `<button class="chip" style="border-left-color:${cats[p.category_id]?.color || "#999"}" data-name="${esc(p.name)}">${esc(p.name)}</button>`).join("")
      : "";

    const row = (it, done) => {
      const c = cats[it.category_id]?.color || "#9E9E9E";
      const q = it.qty === 1 && it.unit_id === "pcs" ? "" : `<span class="qty">${fmtQty(it.qty)} ${esc(this._unitLabel(it.unit_id))}</span>`;
      return `<div class="row ${done ? "done" : ""}" style="--c:${c}" data-item="${it.id}">
        <button class="chk" data-check="${it.id}" aria-label="check">${done ? "✓" : ""}</button>
        <div class="name">${esc(it.name)}${it.note ? `<span class="note">${esc(it.note)}</span>` : ""}</div>${q}</div>`;
    };
    let html = "";
    for (const g of list.view.groups) {
      const c = cats[g.category_id];
      html += `<div class="group" style="--c:${c?.color || "#9E9E9E"}"><div class="ghead"><span>${esc(c?.name || "")}</span></div>
        ${g.item_ids.map((id) => items[id]).filter(Boolean).map((it) => row(it, false)).join("")}</div>`;
    }
    if (!list.view.groups.length) html += `<div class="empty">${t.empty}</div>`;
    if (list.view.done.length) {
      html += `<div class="donehead" data-toggle-done><span>${this._doneOpen ? "▾" : "▸"} ${esc(t.done)} (${list.view.done.length})</span>
        ${this._doneOpen ? `<button class="btn small secondary" data-clear-done>${esc(t.clear_done)}</button>` : ""}</div>`;
      if (this._doneOpen) html += `<div class="group">${list.view.done.map((id) => items[id]).filter(Boolean).map((it) => row(it, true)).join("")}</div>`;
    }
    $("#content").innerHTML = html;
  }

  _onContentClick(e) {
    const list = this._list();
    if (e.target.closest("[data-clear-done]")) { e.stopPropagation(); this._apply([{ op: "clear_checked", list_id: list.id }]); return; }
    if (e.target.closest("[data-toggle-done]")) { this._doneOpen = !this._doneOpen; this._render(); return; }
    const chk = e.target.closest("[data-check]");
    if (chk) {
      const it = this._items()[chk.dataset.check];
      this._apply([{ op: it?.checked ? "uncheck" : "check", item_id: chk.dataset.check }]);
      return;
    }
    const row = e.target.closest("[data-item]");
    if (row) this._editDialog(row.dataset.item);
  }

  // ---------- Add / Suggest ----------
  _addFromInput() {
    const input = this.shadowRoot.querySelector("#add");
    const text = input.value.trim();
    const list = this._list();
    if (!text || !list) return;
    input.value = ""; clearTimeout(this._suggTimer); this._hideSugg();
    this._apply([{ op: "add", list_id: list.id, text }]);
    input.focus();
  }
  _hideSugg() { this.shadowRoot.querySelector("#sugg").hidden = true; }
  _onInput() {
    clearTimeout(this._suggTimer);
    const prefix = this.shadowRoot.querySelector("#add").value.trim();
    const list = this._list();
    if (!prefix || !list) { this._hideSugg(); return; }
    this._suggTimer = setTimeout(async () => {
      // Menge/Einheit vor dem Namen für die Suche entfernen („3 ban" → „ban")
      const q = prefix.replace(/^\d+(?:[.,]\d+)?\s*(?:x|×|stk|g|kg|ml|l)?\s+/i, "");
      if (!q) { this._hideSugg(); return; }
      try {
        const res = await this._hass.callWS({ type: "clicklist/suggest", list_id: list.id, prefix: q });
        const box = this.shadowRoot.querySelector("#sugg");
        const cats = this._cats();
        // veraltete Antwort (Eingabe wurde inzwischen geändert/abgeschickt) verwerfen
        if (this.shadowRoot.querySelector("#add").value.trim() !== prefix) return;
        if (!res.suggestions.length) { box.hidden = true; return; }
        box.innerHTML = res.suggestions.map((s) =>
          `<div data-name="${esc(s.name)}"><span class="dot" style="background:${cats[s.category_id]?.color || "#999"}"></span>${esc(s.name)}</div>`).join("");
        box.hidden = false;
      } catch (_) { /* Vorschläge sind optional */ }
    }, 120);
  }

  // ---------- Edit dialog ----------
  _editDialog(itemId) {
    const it = this._items()[itemId];
    const list = this._list();
    if (!it || !list) return;
    const t = this.t;
    const cats = (this._snap.categories).filter((c) => c.type === list.type);
    const units = this._snap.units;
    const step = (units.find((u) => u.id === it.unit_id)?.step) || 1;
    const modal = this.shadowRoot.querySelector("#modal");
    modal.innerHTML = `<div class="overlay"><div class="modal">
      <h2>${esc(t.edit)}</h2>
      <label>${t.name}</label><input type="text" id="e-name" value="${esc(it.name)}">
      <label>${t.qty}</label><input type="number" id="e-qty" min="0" step="${step < 1 ? "any" : step}" value="${it.qty}">
      <label>${t.unit}</label><select id="e-unit">${units.map((u) => `<option value="${u.id}" ${u.id === it.unit_id ? "selected" : ""}>${esc(this._unitLabel(u.id))}</option>`).join("")}</select>
      <label>${t.category}</label><select id="e-cat">${cats.map((c) => `<option value="${c.id}" ${c.id === it.category_id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
      <label>${t.note}</label><input type="text" id="e-note" value="${esc(it.note || "")}">
      <label class="check"><input type="checkbox" id="e-learn" checked>${t.learn}</label>
      <div class="buttons"><button class="btn danger" id="e-del">${t.delete}</button><span style="flex:1"></span>
        <button class="btn secondary" id="e-cancel">${t.cancel}</button><button class="btn" id="e-save">${t.save}</button></div>
    </div></div>`;
    const q = (s) => modal.querySelector(s);
    const close = () => { modal.innerHTML = ""; };
    q("#e-cancel").onclick = close;
    q(".overlay").addEventListener("mousedown", (e) => { if (e.target.classList.contains("overlay")) close(); });
    q("#e-del").onclick = async () => { close(); await this._apply([{ op: "delete", item_id: itemId }]); };
    q("#e-save").onclick = async () => {
      const op = { op: "update", item_id: itemId, learn: q("#e-learn").checked, note: q("#e-note").value };
      const qty = parseFloat(q("#e-qty").value.replace(",", "."));
      if (qty > 0 && qty !== it.qty) op.qty = qty;
      if (q("#e-unit").value !== it.unit_id) op.unit_id = q("#e-unit").value;
      if (q("#e-cat").value !== it.category_id) op.category_id = q("#e-cat").value;
      if (q("#e-name").value.trim() && q("#e-name").value.trim() !== it.name) op.name = q("#e-name").value.trim();
      close(); await this._apply([op]);
    };
  }

  // ---------- Settings ----------
  _isAdmin() { return !!this._hass?.user?.is_admin; }

  _settingsHtml() {
    const t = this.t, admin = this._isAdmin();
    if (!admin) return `<div class="card">${esc(t.admin_only)}</div>`;
    const lists = this._snap.lists;
    const types = [...new Set(this._snap.categories.map((c) => c.type))];
    let html = `<div class="card"><h2>${t.lists}</h2>`;
    for (const l of lists) {
      html += `<div class="line" data-list-row="${l.id}"><input type="text" data-list-name value="${esc(l.name)}">
        <span title="${esc(t.cleanup)}">🧹</span><input type="number" min="0" style="width:70px" data-list-cleanup value="${l.cleanup_days}" title="${esc(t.cleanup)}">
        <button class="icon" data-list-del title="${t.delete}">🗑</button></div>`;
    }
    html += `<div class="line"><input type="text" id="nl-name" placeholder="${esc(t.list_name)}">
      <select id="nl-type">${["shopping"].map((ty) => `<option value="${ty}">${esc(this._typeLabel(ty))}</option>`).join("")}</select>
      <button class="btn small" id="nl-add">${t.new_list}</button></div></div>`;
    for (const type of types.filter((ty) => ty === "shopping")) {
      const cats = this._snap.categories.filter((c) => c.type === type);
      html += `<div class="card"><h2>${t.categories} · ${esc(this._typeLabel(type))}</h2>`;
      cats.forEach((c, i) => {
        html += `<div class="line" data-cat-row="${c.id}"><input type="color" data-cat-color value="${esc(c.color)}">
          <input type="text" data-cat-name value="${esc(c.name)}">
          <button class="icon" data-cat-up title="${t.up}" ${i === 0 ? "disabled" : ""}>▲</button>
          <button class="icon" data-cat-down title="${t.down}" ${i === cats.length - 1 ? "disabled" : ""}>▼</button>
          <button class="icon" data-cat-del title="${t.delete}">🗑</button></div>`;
      });
      html += `<div class="line"><input type="color" id="nc-color" value="#2196F3"><input type="text" id="nc-name" placeholder="${esc(t.cat_name)}" data-type="${type}">
        <button class="btn small" id="nc-add">${t.add_category}</button></div>
        <div class="line"><button class="btn small secondary" id="restore" data-type="${type}">${t.restore}</button></div></div>`;
    }
    for (const l of lists) {
      const seq = this._routeSeq(l);
      html += `<div class="card" data-route="${l.id}"><h2>${t.route} · ${esc(l.name)}</h2><div class="hint">${esc(t.route_hint)}</div>`;
      seq.forEach((c, i) => {
        html += `<div class="line" data-route-cat="${c.id}"><span class="dot" style="background:${esc(c.color)}"></span><span style="flex:1">${esc(c.name)}</span>
          <button class="icon" data-route-up ${i === 0 ? "disabled" : ""} title="${t.up}">▲</button>
          <button class="icon" data-route-down ${i === seq.length - 1 ? "disabled" : ""} title="${t.down}">▼</button></div>`;
      });
      html += `<div class="line"><button class="btn small secondary" data-route-reset>${t.route_reset}</button></div></div>`;
    }
    html += `<div class="card"><h2>${t.backup}</h2><div class="line"><button class="btn small" id="bk-export">${t.export}</button>
      <button class="btn small secondary" id="bk-import">${t.import}</button><input type="file" id="bk-file" accept="application/json,.json" hidden></div></div>`;
    return html;
  }

  _routeSeq(list) {
    const cats = this._snap.categories.filter((c) => c.type === list.type);
    const byId = Object.fromEntries(cats.map((c) => [c.id, c]));
    const first = (list.category_order || []).filter((id) => byId[id]).map((id) => byId[id]);
    const rest = cats.filter((c) => !first.includes(c)).sort((a, b) => a.sort - b.sort);
    return [...first, ...rest];
  }

  _bindSettings() {
    const root = this.shadowRoot.querySelector("#content");
    const t = this.t;
    const cats = this._snap.categories;
    root.querySelectorAll("[data-list-row]").forEach((row) => {
      const id = row.dataset.listRow;
      row.querySelector("[data-list-name]").onchange = (e) => this._manage("list_update", { list_id: id, name: e.target.value });
      row.querySelector("[data-list-cleanup]").onchange = (e) => this._manage("list_update", { list_id: id, cleanup_days: Math.max(0, parseInt(e.target.value || "0", 10)) });
      row.querySelector("[data-list-del]").onclick = () => { if (confirm(t.confirm_list)) this._manage("list_delete", { list_id: id }); };
    });
    const add = root.querySelector("#nl-add");
    if (add) add.onclick = async () => {
      const name = root.querySelector("#nl-name").value.trim();
      if (name) await this._manage("list_create", { type: root.querySelector("#nl-type").value, name });
    };
    root.querySelectorAll("[data-cat-row]").forEach((row) => {
      const id = row.dataset.catRow;
      const own = cats.find((c) => c.id === id);
      const sibs = cats.filter((c) => c.type === own.type);
      const idx = sibs.findIndex((c) => c.id === id);
      const swap = async (other) => {
        if (!sibs[other]) return;
        const order = sibs.map((c) => c.id);
        [order[idx], order[other]] = [order[other], order[idx]];
        for (let i = 0; i < order.length; i++) await this._manage("category_update", { category_id: order[i], sort: i });
      };
      row.querySelector("[data-cat-color]").onchange = (e) => this._manage("category_update", { category_id: id, color: e.target.value });
      row.querySelector("[data-cat-name]").onchange = (e) => this._manage("category_update", { category_id: id, name: e.target.value });
      row.querySelector("[data-cat-up]").onclick = () => swap(idx - 1);
      row.querySelector("[data-cat-down]").onclick = () => swap(idx + 1);
      row.querySelector("[data-cat-del]").onclick = () => { if (confirm(t.confirm_cat)) this._manage("category_delete", { category_id: id }); };
    });
    const nc = root.querySelector("#nc-add");
    if (nc) nc.onclick = async () => {
      const name = root.querySelector("#nc-name").value.trim();
      if (name) await this._manage("category_add", { type: root.querySelector("#nc-name").dataset.type, name, color: root.querySelector("#nc-color").value });
    };
    root.querySelectorAll("[data-route]").forEach((card) => {
      const list = this._snap.lists.find((l) => l.id === card.dataset.route);
      const seq = this._routeSeq(list).map((c) => c.id);
      const save = (order) => this._manage("list_update", { list_id: list.id, category_order: order });
      card.querySelectorAll("[data-route-cat]").forEach((row) => {
        const i = seq.indexOf(row.dataset.routeCat);
        const move = (j) => { const o = [...seq]; [o[i], o[j]] = [o[j], o[i]]; save(o); };
        row.querySelector("[data-route-up]").onclick = () => move(i - 1);
        row.querySelector("[data-route-down]").onclick = () => move(i + 1);
      });
      card.querySelector("[data-route-reset]").onclick = () => save([]);
    });
    root.querySelector("#bk-export").onclick = async () => {
      const data = await this._hass.callWS({ type: "clicklist/export" }).catch((e) => this._toast(e.message));
      if (!data) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: "application/json" }));
      a.download = `clicklist-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    };
    const file = root.querySelector("#bk-file");
    root.querySelector("#bk-import").onclick = () => file.click();
    file.onchange = async () => {
      const f = file.files[0]; file.value = "";
      if (!f || !confirm(t.import_confirm)) return;
      try {
        const backup = JSON.parse(await f.text());
        await this._hass.callWS({ type: "clicklist/manage", action: "import", data: { backup } });
        this._toast(t.imported);
      } catch (err) { this._toast(err.message || String(err)); }
    };
    const rs = root.querySelector("#restore");
    if (rs) rs.onclick = () => this._manage("category_restore", { type: rs.dataset.type });
  }
}

customElements.define("clicklist-panel", ClickListPanel);

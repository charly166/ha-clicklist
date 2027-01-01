/* HA ClickList – Sidebar-Panel (Vanilla Web Component, kein Build-Schritt) */
import { applyQueue, isConnectionError } from "./lib/queue.js";
import { createStepper, STEPPER_CSS } from "./lib/stepper.js";
import { dueInfo } from "./lib/due.js";

const I18N = {
  de: {
    title: "ClickList", general: "Allgemein", color: "Farbe", assigned: "Zugeordnet an", people_title: "Personen",
    people_hint: "Wähle die Home-Assistant-Personen, die in ClickList erscheinen. Listen lassen sich ihnen dann zuordnen.", no_people: "Keine Personen in Home Assistant gefunden.",
    rub: { shopping: "Einkaufsliste", packing: "Packliste", todo: "ToDo-Liste" }, people_filter: "Listen einer Person anzeigen",
    add_ph: "Artikel hinzufügen … z. B. 3 Bananen, 500 g Hack", add: "Hinzufügen",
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
    shop: "Einkaufsmodus", just_checked: "Gerade abgehakt", offline: "Offline – Änderungen werden gesendet, sobald die Verbindung steht", syncing: "Sende Änderungen …", pending: "wartet",
    route: "Laufweg", route_hint: "Reihenfolge der Kategorien in dieser Liste (z. B. wie im Laden)", route_reset: "Standardreihenfolge",
    backup: "Sicherung", export: "Sicherung herunterladen", import: "Sicherung einspielen", import_confirm: "Alle aktuellen Daten werden ersetzt. Fortfahren?", imported: "Sicherung eingespielt", merged: "Menge zu vorhandenem Eintrag addiert", reopened: "Eintrag wieder auf die Liste gesetzt",
    add_ph_other: "Gegenstand hinzufügen … z. B. Reisepass", exists: "Steht schon auf der Liste",
    reset: "Zurücksetzen", packed: "gepackt", all: "Alle", person: "Person", no_person: "– niemand –",
    persons: "Personen (durch Komma getrennt)", save_tpl: "Als Vorlage speichern", tpl_name: "Name der Vorlage",
    templates: "Vorlagen", from_tpl: "Aus Vorlage", no_tpl: "Leer starten", tpl_saved: "Vorlage gespeichert",
    confirm_tpl: "Vorlage löschen?", no_templates: "Noch keine Vorlagen. Speichere eine Liste über das Disketten-Symbol als Vorlage.",
    rename: "Umbenennen", items_n: "Einträge",
    add_ph_todo: "Aufgabe hinzufügen … z. B. Steuererklärung", due: "Fällig", prio: "Priorität", done_n: "erledigt",
    prios: { high: "Hoch", normal: "Normal", low: "Niedrig" }, overdue: "überfällig", today: "heute", tomorrow: "morgen",
  },
  en: {
    title: "ClickList", general: "General", color: "Colour", assigned: "Assigned to", people_title: "People",
    people_hint: "Choose the Home Assistant people that appear in ClickList. Lists can then be assigned to them.", no_people: "No people found in Home Assistant.",
    rub: { shopping: "Shopping list", packing: "Packing list", todo: "To-do list" }, people_filter: "Show lists of a person",
    add_ph: "Add item … e.g. 3 bananas, 500 g mince", add: "Add",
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
    shop: "Shopping mode", just_checked: "Just checked", offline: "Offline – changes are sent when the connection returns", syncing: "Sending changes …", pending: "pending",
    route: "Store route", route_hint: "Order of categories in this list (e.g. as in the store)", route_reset: "Default order",
    backup: "Backup", export: "Download backup", import: "Restore backup", import_confirm: "All current data will be replaced. Continue?", imported: "Backup restored", merged: "Quantity added to existing item", reopened: "Item put back on the list",
    add_ph_other: "Add item … e.g. passport", exists: "Already on the list",
    reset: "Reset", packed: "packed", all: "All", person: "Person", no_person: "– nobody –",
    persons: "People (comma separated)", save_tpl: "Save as template", tpl_name: "Template name",
    templates: "Templates", from_tpl: "From template", no_tpl: "Start empty", tpl_saved: "Template saved",
    confirm_tpl: "Delete template?", no_templates: "No templates yet. Save a list as a template with the disk icon.",
    rename: "Rename", items_n: "items",
    add_ph_todo: "Add task … e.g. tax return", due: "Due", prio: "Priority", done_n: "done",
    prios: { high: "High", normal: "Normal", low: "Low" }, overdue: "overdue", today: "today", tomorrow: "tomorrow",
  },
};

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const TYPES = ["shopping", "packing", "todo"];
const TYPE_ICON = { shopping: "mdi:cart", packing: "mdi:bag-suitcase", todo: "mdi:checkbox-marked-circle-outline" };
const PALETTE = ["#039BE5", "#43A047", "#F57C00", "#8E24AA", "#E53935", "#00897B", "#5E35B1", "#D81B60", "#6D4C41", "#546E7A"];
const fmtQty = (q) => String(Math.round(q * 1000) / 1000).replace(".", ",");

const STYLE = `
${STEPPER_CSS}
:host { display:block; height:100%; min-height:calc(100vh + 1px); background:var(--primary-background-color); color:var(--primary-text-color); font-family:var(--paper-font-body1_-_font-family, Roboto, sans-serif); }
* { box-sizing:border-box; }
[hidden] { display:none !important; }
.wrap { max-width:720px; margin:0 auto; padding:0 12px 80px; }
header { position:sticky; top:0; z-index:3; background:var(--app-header-background-color, var(--primary-color)); color:var(--app-header-text-color, #fff); display:flex; align-items:center; gap:8px; padding:8px 12px; }
header h1 { font-size:20px; font-weight:500; margin:0; flex:0 1 auto; white-space:nowrap; }
header button { background:none; border:none; color:inherit; font-size:22px; cursor:pointer; padding:6px 8px; border-radius:8px; }
header button:hover { background:rgba(255,255,255,.15); }
.tabs { display:flex; gap:6px; overflow-x:auto; padding:10px 0 4px; }
.tab { border:1px solid var(--divider-color); background:var(--card-background-color); color:var(--primary-text-color); padding:6px 14px; border-radius:18px; cursor:pointer; white-space:nowrap; font-size:14px; }
.tab.active { background:var(--primary-color); color:var(--text-primary-color,#fff); border-color:var(--primary-color); }
.addbar { position:relative; margin:10px 0 6px; display:flex; gap:8px; flex-wrap:wrap; align-items:center; }
.addbar #add { flex:1 1 200px; min-width:0; font-size:16px; padding:12px 14px; border-radius:10px; border:1px solid var(--divider-color); background:var(--card-background-color); color:var(--primary-text-color); }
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
.modal .stepper { width:fit-content; }
.modal .stepper .s-val { width:58px; padding:0; border:none; background:none; border-radius:0; }
.modal .stepper select.s-unit { width:auto; max-width:58px; padding:0; border:none; background:none; appearance:none; -webkit-appearance:none; }
.modal .buttons { display:flex; gap:8px; margin-top:16px; justify-content:flex-end; }
.modal .check { display:flex; align-items:center; gap:8px; margin-top:12px; font-size:14px; }
.modal .check input { width:auto; }
.progress { height:8px; border-radius:4px; background:var(--secondary-background-color); overflow:hidden; margin:10px 0 4px; }
.progress div { height:100%; background:var(--success-color,#43a047); transition:width .25s; }
.pcount { font-size:13px; opacity:.7; text-align:right; }
.shop .row { padding:18px 12px; }
.shop .chk { width:38px; height:38px; font-size:22px; }
.shop .name { font-size:20px; }
.shop .qty { font-size:16px; padding:4px 12px; }
.shop .ghead { font-size:16px; padding:8px 12px; }
.row.pending .name::after { content:" ⏳"; font-size:12px; }
header button.on { background:rgba(255,255,255,.25); }
.hint { font-size:12px; opacity:.65; margin-bottom:6px; }
header { border-bottom:3px solid var(--primary-color); }
header { container-type:inline-size; }
.types { display:flex; flex:1 1 auto; gap:4px; justify-content:center; justify-content:safe center; min-width:0; overflow-x:auto; scrollbar-width:none; }
.types::-webkit-scrollbar { display:none; }
header > button { flex-shrink:0; }
.type { flex-shrink:0; display:flex; align-items:center; gap:6px; border:none; background:transparent; color:inherit; padding:6px 12px; border-radius:18px; font-size:14px; cursor:pointer; white-space:nowrap; }
.type ha-icon { --mdc-icon-size:22px; }
.type.active, .type.active:hover { background:var(--primary-color); color:var(--text-primary-color,#fff); }
@container (max-width:900px) { header h1 { display:none; } }
@container (max-width:620px) { .type span { display:none; } .type.active span { display:inline; } }
@container (max-width:820px) { .types.n4 .type span { display:none; } .types.n4 .type.active span { display:inline; } }
.tab { border-left-width:5px; border-left-color:var(--lc, var(--divider-color)); display:flex; align-items:center; gap:6px; flex-shrink:0; }
.tab.active { background:var(--lc, var(--primary-color)); border-color:var(--lc, var(--primary-color)); color:#fff; }
.av { width:28px; height:28px; border-radius:50%; border:2px solid var(--divider-color); background:var(--secondary-background-color); color:var(--primary-text-color); font-size:12px; font-weight:700; display:flex; align-items:center; justify-content:center; overflow:hidden; padding:0; cursor:pointer; flex:none; filter:grayscale(1); opacity:.7; }
.av img { width:100%; height:100%; object-fit:cover; display:block; }
.av.on { filter:none; opacity:1; border-color:var(--primary-color); }
.av.mini { width:18px; height:18px; font-size:9px; border-width:1px; border-color:#fff; filter:none; opacity:1; cursor:inherit; margin-left:-4px; }
.avs { display:flex; gap:6px; flex-wrap:wrap; align-items:center; }
.avs.lg .av { width:38px; height:38px; font-size:15px; }
.pfilter .av { width:34px; height:34px; font-size:14px; }
.pfilter { display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin:8px 0 2px; }
.pf { border:1px solid var(--divider-color); background:var(--card-background-color); color:var(--primary-text-color); border-radius:14px; padding:3px 12px; font-size:13px; cursor:pointer; }
.pf.active { background:var(--secondary-text-color); color:var(--card-background-color); }
#person { font-size:15px; padding:11px 8px; border-radius:10px; border:1px solid var(--divider-color); background:var(--card-background-color); color:var(--primary-text-color); max-width:140px; }
#due, #prio { font-size:15px; padding:10px 8px; border-radius:10px; border:1px solid var(--divider-color); background:var(--card-background-color); color:var(--primary-text-color); }
.dueb { border-radius:12px; padding:2px 10px; font-size:12px; white-space:nowrap; background:var(--secondary-background-color); }
.dueb.over { background:var(--error-color,#db4437); color:#fff; }
.dueb.soon { background:var(--warning-color,#f5a623); color:#000; }
.prio-high { color:var(--error-color,#db4437); font-weight:700; margin-right:4px; }
.prio-low { opacity:.6; margin-right:4px; }
.who { background:color-mix(in srgb, var(--primary-color) 25%, transparent); border-radius:12px; padding:2px 10px; font-size:12px; white-space:nowrap; }
/* Auswahllisten: runde, zum Design passende Dropdowns (Chrome/Edge 135+; sonst bleibt das Standard-Dropdown) */
@supports (appearance: base-select) {
  .modal select, .line select, #prio { appearance:base-select; cursor:pointer; }
  .modal select::picker(select), .line select::picker(select), #prio::picker(select) {
    appearance:base-select; border:1px solid var(--divider-color); border-radius:14px; padding:6px;
    background:var(--card-background-color); color:var(--primary-text-color); box-shadow:0 8px 24px rgba(0,0,0,.4);
  }
  .modal select option, .line select option, #prio option { padding:10px 12px; border-radius:10px; font-size:15px; cursor:pointer; }
  .modal select option:hover, .line select option:hover, #prio option:hover { background:var(--secondary-background-color); }
  .modal select option:checked, .line select option:checked, #prio option:checked { background:color-mix(in srgb, var(--primary-color) 25%, transparent); }
  .modal select::picker-icon, .line select::picker-icon, #prio::picker-icon { color:var(--secondary-text-color); }
}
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
    this._type = localStorage.getItem("clicklist.type") || "shopping";
    this._pp = [];  // Personenfilter für die Listen
    this._sset = "shopping";
    this._unsub = null;
    this._offline = false;
    this._suggTimer = null;
    this._built = false;
    this._queue = JSON.parse(localStorage.getItem("clicklist.queue") || "[]");
    this._shop = localStorage.getItem("clicklist.shop") === "1";
    this._eff = null;
    this._flushing = false;
    this._wake = null;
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
      const conn = this._hass.connection;
      if (!this._connBound) {
        this._connBound = true;
        conn.addEventListener("disconnected", () => { this._offline = true; this._renderStatus(); });
        conn.addEventListener("ready", () => { this._offline = false; this._flush(); this._renderStatus(); });
        this._flushTimer = setInterval(() => { if (this._queue.length) this._flush(); }, 10000);
      }
      this._unsub = await conn.subscribeMessage((snap) => {
        this._offline = false;
        this._snap = snap;
        this._render();
        this._flush();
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
        <div class="pfilter" id="pfilter" hidden></div>
        <div class="tabs" id="tabs"></div>
        <div id="addzone">
          <div class="addbar"><input id="add" type="text" autocomplete="off" enterkeyhint="done"><input type="date" id="due" hidden title="due"><select id="prio" hidden title="prio"></select><span id="stepper-slot"></span><button class="btn" id="addbtn"></button><div class="sugg" id="sugg" hidden></div></div>
          <div class="chips" id="chips"></div>
        </div>
        <div id="content"></div>
      </div>
      <div id="modal"></div>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    const input = $("#add");
    this._stepper = createStepper(document, { onSubmit: () => this._addFromInput() });
    $("#stepper-slot").replaceWith(this._stepper.el);
    this._known = false;
    input.addEventListener("input", () => this._onInput());
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); this._addFromInput(); } if (e.key === "Escape") this._hideSugg(); });
    input.addEventListener("blur", () => setTimeout(() => this._hideSugg(), 150));
    $("#addbtn").addEventListener("click", () => this._addFromInput());
    $("#sugg").addEventListener("mousedown", (e) => e.preventDefault());
    $("#sugg").addEventListener("click", (e) => {
      const el = e.target.closest("[data-name]");
      if (!el) return;
      input.value = el.dataset.name; this._hideSugg(); input.focus();
      this._prefill(el.dataset.name, Number(el.dataset.qty), el.dataset.unit);
    });
    $("#chips").addEventListener("click", (e) => {
      const el = e.target.closest("[data-name]");
      if (el) this._apply([{ op: "add", list_id: this._list()?.id, text: el.dataset.name }]);
    });
    this.shadowRoot.querySelector("header").addEventListener("click", (e) => {
      const el = e.target.closest("[data-type]");
      if (!el) return;
      if (this._view === "settings") { this._sset = el.dataset.type; this._renderHeader(); this._render(); return; }
      if (el.dataset.type === this._type) return;
      this._type = el.dataset.type; localStorage.setItem("clicklist.type", this._type);
      this._listId = null; this._render();
    });
    $("#pfilter").addEventListener("click", (e) => {
      const el = e.target.closest("[data-pp]");
      if (!el) return;
      const id = el.dataset.pp;
      this._pp = this._pp.includes(id) ? this._pp.filter((x) => x !== id) : [...this._pp, id];
      this._render();
    });
    $("#tabs").addEventListener("click", (e) => {
      const el = e.target.closest("[data-list]");
      if (el) { this._listId = el.dataset.list; localStorage.setItem("clicklist.list", this._listId); this._render(); }
    });
    $("#content").addEventListener("click", (e) => this._onContentClick(e));
    this._renderHeader();
  }

  // ---------- Helpers ----------
  _data() { return this._eff || this._snap; }
  _visibleLists() {
    const all = this._data()?.lists || [];
    return all.filter((l) => l.type === this._type && (!this._pp.length || (l.persons || []).some((p) => this._pp.includes(p))));
  }
  _list() {
    const lists = this._visibleLists();
    return lists.find((l) => l.id === this._listId) || lists[0];
  }
  _color(list) {
    if (!list) return PALETTE[0];
    if (list.color) return list.color;
    const i = (this._data()?.lists || []).findIndex((l) => l.id === list.id);
    return PALETTE[Math.max(i, 0) % PALETTE.length];
  }
  // Home-Assistant-Personen (person.*) mit Name und Foto
  _person(id) {
    const st = this._hass?.states?.[id];
    if (!st) return null;
    return { id, name: st.attributes.friendly_name || id, picture: st.attributes.entity_picture || null };
  }
  _allPeople() {
    return Object.keys(this._hass?.states || {}).filter((k) => k.startsWith("person.")).map((k) => this._person(k)).sort((a, b) => a.name.localeCompare(b.name));
  }
  _people() {
    const ids = this._data()?.settings?.person_ids || [];
    return ids.map((id) => this._person(id)).filter(Boolean);
  }
  _avatar(p, { on = false, attr = "", cls = "" } = {}) {
    const inner = p.picture ? `<img src="${esc(p.picture)}" alt="">` : esc((p.name || "?").trim().charAt(0).toUpperCase());
    const tag = cls.includes("mini") ? "span" : "button";  // im Tab-Button darf kein weiterer Button stehen
    return `<${tag} class="av ${on ? "on" : ""} ${cls}" ${attr} title="${esc(p.name)}">${inner}</${tag}>`;
  }
  _cats() { return Object.fromEntries((this._data()?.categories || []).map((c) => [c.id, c])); }
  _items() { return Object.fromEntries((this._data()?.items || []).map((i) => [i.id, i])); }
  _unitLabel(id) { return this.t.units[id] || id; }
  _typeLabel(type) { return this.t[type] || type; }

  _saveQueue() { localStorage.setItem("clicklist.queue", JSON.stringify(this._queue)); }
  _enqueue(ops) {
    this._queue.push(...ops);
    this._saveQueue();
    this._render();
    this._flush();
  }
  _newId() {
    const a = new Uint8Array(16);
    crypto.getRandomValues(a);
    return [...a].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  _call(msg, ms = 8000) {
    return Promise.race([
      this._hass.callWS(msg),
      new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error("timeout"), { name: "TimeoutError" })), ms)),
    ]);
  }

  async _apply(ops) {
    ops = ops.map((o) => (o.op === "add" && !o.id ? { ...o, id: this._newId() } : o));
    // Reihenfolge wahren: solange etwas in der Queue steht, hängt alles hinten an
    if (this._queue.length || this._offline || this._hass.connection?.connected === false) {
      this._enqueue(ops);
      return;
    }
    try {
      const res = await this._call({ type: "clicklist/apply", ops });
      this._notifyResults(res.results);
      return res.results;
    } catch (err) {
      if (isConnectionError(err)) this._enqueue(ops);
      else this._toast(err.message || String(err));
    }
  }

  _notifyResults(results) {
    const bad = results.find((r) => !r.ok);
    if (bad) this._toast(bad.error);
    else if (results.some((r) => r.merged)) this._toast(this.t.merged);
    else if (results.some((r) => r.reopened)) this._toast(this.t.reopened);
    else if (results.some((r) => r.exists)) this._toast(this.t.exists);
  }

  async _flush() {
    if (this._flushing || this._offline || !this._queue.length || this._hass?.connection?.connected === false) return;
    this._flushing = true;
    let again = false;
    const batch = this._queue.slice();
    try {
      const res = await this._call({ type: "clicklist/apply", ops: batch });
      this._queue = this._queue.slice(batch.length);
      this._saveQueue();
      again = this._queue.length > 0;  // währenddessen Dazugekommenes gleich hinterherschicken
      const failed = res.results.filter((r) => !r.ok);
      if (failed.length) this._toast(failed[0].error);
    } catch (err) {
      if (!isConnectionError(err)) {  // unbrauchbare Operationen nicht ewig mitschleppen
        this._queue = this._queue.slice(batch.length);
        this._saveQueue();
        this._toast(err.message || String(err));
      }
    } finally {
      this._flushing = false;
      this._render();
      if (again) this._flush();
    }
  }

  _renderStatus() {
    const el = this.shadowRoot.querySelector("#status");
    if (!el) return;
    const n = this._queue.length, t = this.t;
    el.innerHTML = this._offline ? `<div class="status">⏳ ${esc(t.offline)}${n ? ` (${n})` : ""}</div>`
      : n ? `<div class="status">${esc(t.syncing)} (${n})</div>` : "";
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
    const settings = this._view === "settings";
    const cur = settings ? this._sset : this._type;
    const btn = (ty, icon, label) => `<button class="type ${ty === cur ? "active" : ""}" data-type="${ty}" title="${esc(label)}"><ha-icon icon="${icon}"></ha-icon><span>${esc(label)}</span></button>`;
    const types = TYPES.map((ty) => btn(ty, TYPE_ICON[ty], t.rub[ty])).join("") + (settings ? btn("general", "mdi:cog-outline", t.general) : "");
    h.innerHTML = `${this._narrow ? `<button id="menu" title="${t.menu}">☰</button>` : ""}
      <h1>${esc(t.title)}</h1><div class="types ${settings ? "n4" : ""}">${types}</div>
      ${settings ? "" : `<button id="shopbtn" class="${this._shop ? "on" : ""}" title="${esc(t.shop)}">🛒</button>`}
      <button id="toggle" title="${settings ? t.back : t.settings}">${settings ? "✕" : "⚙"}</button>`;
    h.querySelector("#menu")?.addEventListener("click", () =>
      this.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true })));
    h.querySelector("#shopbtn")?.addEventListener("click", () => this._setShop(!this._shop));
    h.querySelector("#toggle").addEventListener("click", () => {
      this._view = settings ? "list" : "settings";
      if (!settings) this._sset = this._type;
      this._renderHeader(); this._render();
    });
  }

  _render() {
    const $ = (s) => this.shadowRoot.querySelector(s);
    const t = this.t;
    $("#add").placeholder = t.add_ph;
    $("#addbtn").textContent = t.add;
    if (!this._snap) { $("#content").innerHTML = `<div class="empty">${t.loading}</div>`; return; }
    this._eff = applyQueue(this._snap, this._queue, new Date().toISOString());
    const unitsKey = JSON.stringify(this._eff.units) + (this._hass?.language || "");
    if (unitsKey !== this._unitsKey) {
      this._unitsKey = unitsKey;
      this._stepper.setUnits(this._eff.units, (u) => this._unitLabel(u));
    }
    this._renderStatus();
    const settings = this._view === "settings";
    $("#addzone").hidden = settings || this._shop;
    $("#tabs").hidden = settings;
    if (settings) $("#pfilter").hidden = true;
    this._renderHeader();
    if (settings) {
      this.style.setProperty("--primary-color", this._color(this._eff.lists.find((l) => l.type === this._sset))); $("#content").innerHTML = this._settingsHtml(); this._bindSettings(); return; }

    const lists = this._visibleLists();
    let list = this._list();
    this.style.setProperty("--primary-color", this._color(list || this._eff.lists.find((l) => l.type === this._type)));
    const shopping = !list || list.type === "shopping";
    const isTodo = list?.type === "todo";
    $("#add").placeholder = shopping ? t.add_ph : isTodo ? t.add_ph_todo : t.add_ph_other;
    $("#due").hidden = !isTodo; $("#prio").hidden = !isTodo;
    $("#due").title = t.due;
    if (!$("#prio").options.length || this._prioLang !== (this._hass?.language || "")) {
      this._prioLang = this._hass?.language || "";
      $("#prio").innerHTML = ["normal", "high", "low"].map((k) => `<option value="${k}">${esc(t.prios[k])}</option>`).join("");
    }
    this._stepper.el.hidden = !shopping;
    const people = this._people();
    const pf = $("#pfilter");
    pf.hidden = people.length < 2;
    pf.title = t.people_filter;
    pf.innerHTML = people.map((p) => this._avatar(p, { on: this._pp.includes(p.id), attr: `data-pp="${esc(p.id)}"` })).join("");
    $("#tabs").innerHTML = lists.map((l) =>
      `<button class="tab ${list && l.id === list.id ? "active" : ""}" style="--lc:${esc(this._color(l))}" data-list="${esc(l.id)}">${esc(l.name)}${(l.persons || []).map((id) => this._person(id)).filter(Boolean).map((p) => this._avatar(p, { cls: "mini" })).join("")}</button>`).join("");
    if (!list) { $("#content").innerHTML = `<div class="empty">${t.empty}</div>`; $("#chips").innerHTML = ""; return; }
    this._listId = list.id;
    const cats = this._cats(), items = this._items();

    $("#chips").innerHTML = (list.frequent || []).length
      ? (list.frequent).map((p) => `<button class="chip" style="border-left-color:${esc(cats[p.category_id]?.color || "#999")}" data-name="${esc(p.name)}">${esc(p.name)}</button>`).join("")
      : "";

    const row = (it, done) => {
      const c = cats[it.category_id]?.color || "#9E9E9E";
      const q = (it.qty === 1 && it.unit_id === "pcs") || !shopping ? "" : `<span class="qty">${fmtQty(it.qty)} ${esc(this._unitLabel(it.unit_id))}</span>`;
      const dueB = it.due ? this._dueBadge(it) : "";
      const prioB = it.priority === "high" ? `<span class="prio-high" title="${esc(t.prios.high)}">!</span>` : it.priority === "low" ? `<span class="prio-low" title="${esc(t.prios.low)}">↓</span>` : "";
      return `<div class="row ${done ? "done" : ""} ${it.pending ? "pending" : ""}" style="--c:${esc(c)}" data-item="${esc(it.id)}">
        <button class="chk" data-check="${esc(it.id)}" aria-label="check">${done ? "✓" : ""}</button>
        <div class="name">${prioB}${esc(it.name)}${it.note ? `<span class="note">${esc(it.note)}</span>` : ""}</div>${dueB}${q}</div>`;
    };
    const view = list.view;
    let html = "";
    if (this._shop || !shopping) {
      const total = view.done.length + view.groups.reduce((n, g) => n + g.item_ids.length, 0);
      const pct = total ? Math.round((view.done.length / total) * 100) : 0;
      html += `<div class="progress"><div style="width:${pct}%"></div></div><div class="pcount">${view.done.length} / ${total}${shopping ? "" : ` ${esc(isTodo ? t.done_n : t.packed)}`}</div>`;
    }
    for (const g of list.view.groups) {
      const c = cats[g.category_id];
      html += `<div class="group" style="--c:${esc(c?.color || "#9E9E9E")}"><div class="ghead"><span>${esc(c?.name || "")}</span></div>
        ${g.item_ids.map((id) => items[id]).filter(Boolean).map((it) => row(it, false)).join("")}</div>`;
    }
    if (!list.view.groups.length) html += `<div class="empty">${t.empty}</div>`;
    if (this._shop && list.view.done.length) {
      html += `<div class="donehead"><span>${esc(t.just_checked)}</span></div><div class="group">${list.view.done.slice(0, 5).map((id) => items[id]).filter(Boolean).map((it) => row(it, true)).join("")}</div>`;
    } else if (list.view.done.length) {
      html += `<div class="donehead" data-toggle-done><span>${this._doneOpen ? "▾" : "▸"} ${esc(t.done)} (${list.view.done.length})</span>
        ${shopping || isTodo ? (this._doneOpen ? `<button class="btn small secondary" data-clear-done>${esc(t.clear_done)}</button>` : "") : `<button class="btn small secondary" data-reset>${esc(t.reset)}</button>`}</div>`;
      if (this._doneOpen) html += `<div class="group">${list.view.done.map((id) => items[id]).filter(Boolean).map((it) => row(it, true)).join("")}</div>`;
    }
    $("#content").className = this._shop ? "shop" : "";
    $("#content").innerHTML = html;
  }

  _dueBadge(it) {
    const { cls, label } = dueInfo(it.due, it.checked, this.t, this._hass?.language);
    return `<span class="dueb ${cls}">${esc(label)}</span>`;
  }

  _setShop(on) {
    this._shop = on;
    localStorage.setItem("clicklist.shop", on ? "1" : "0");
    this._wakeLock(on);
    this._renderHeader();
    this._render();
  }
  async _wakeLock(on) {
    try {
      if (on && navigator.wakeLock) this._wake = await navigator.wakeLock.request("screen");
      else if (this._wake) { await this._wake.release(); this._wake = null; }
    } catch (_) { /* braucht https; optional */ }
  }

  _onContentClick(e) {
    const list = this._list();
    if (e.target.closest("[data-clear-done]")) { e.stopPropagation(); this._apply([{ op: "clear_checked", list_id: list.id }]); return; }
    if (e.target.closest("[data-reset]")) { e.stopPropagation(); this._apply([{ op: "reset_list", list_id: list.id }]); return; }
    if (e.target.closest("[data-toggle-done]")) { this._doneOpen = !this._doneOpen; this._render(); return; }
    const chk = e.target.closest("[data-check]");
    if (chk) {
      const it = this._items()[chk.dataset.check];
      this._apply([{ op: it?.checked ? "uncheck" : "check", item_id: chk.dataset.check }]);
      return;
    }
    const row = e.target.closest("[data-item]");
    if (!row) return;
    if (this._shop) {
      const it = this._items()[row.dataset.item];
      if (it) this._apply([{ op: it.checked ? "uncheck" : "check", item_id: it.id }]);
    } else this._editDialog(row.dataset.item);
  }

  // ---------- Add / Suggest ----------
  _addFromInput() {
    const input = this.shadowRoot.querySelector("#add");
    const text = input.value.trim();
    const list = this._list();
    if (!text || !list) return;
    input.value = ""; clearTimeout(this._suggTimer); this._hideSugg();
    const op = { op: "add", list_id: list.id, text };
    const st = this._stepper.get();
    if (list.type === "shopping" && (st.touched || this._known)) { op.hint_qty = st.qty; op.hint_unit = st.unit; }
    if (list.type === "todo") {
      const due = this.shadowRoot.querySelector("#due"), prio = this.shadowRoot.querySelector("#prio");
      if (due.value) op.due = due.value;
      if (prio.value !== "normal") op.priority = prio.value;
      due.value = ""; prio.value = "normal";
    }
    this._stepper.reset(); this._known = false;
    this._apply([op]);
    input.focus();
  }
  _prefill(_name, qty, unit) {
    if (this._stepper.get().touched) return;  // manuelle Wahl hat Vorrang
    this._stepper.set(qty, unit, false);
    this._known = true;
  }
  _hideSugg() { this.shadowRoot.querySelector("#sugg").hidden = true; }
  _onInput() {
    clearTimeout(this._suggTimer);
    const prefix = this.shadowRoot.querySelector("#add").value.trim();
    const list = this._list();
    if (!prefix || !list) {
      this._hideSugg();
      if (!prefix && !this._stepper.get().touched) { this._stepper.reset(); this._known = false; }
      return;
    }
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
        // Bekanntes Produkt exakt getippt → Stepper aus dem Gedächtnis vorbelegen
        const exact = res.suggestions.find((s) => s.name.toLowerCase() === q.toLowerCase());
        if (exact) this._prefill(exact.name, exact.default_qty, exact.unit_id);
        else if (!this._stepper.get().touched && this._known) { this._stepper.reset(); this._known = false; }
        if (!res.suggestions.length) { box.hidden = true; return; }
        box.innerHTML = res.suggestions.map((s) =>
          `<div data-name="${esc(s.name)}" data-qty="${esc(s.default_qty)}" data-unit="${esc(s.unit_id)}"><span class="dot" style="background:${esc(cats[s.category_id]?.color || "#999")}"></span>${esc(s.name)}</div>`).join("");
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
    const cats = (this._data().categories).filter((c) => c.type === list.type);
    const units = this._data().units;
    const shopping = list.type === "shopping";
    const modal = this.shadowRoot.querySelector("#modal");
    modal.innerHTML = `<div class="overlay"><div class="modal">
      <h2>${esc(t.edit)}</h2>
      <label>${t.name}</label><input type="text" id="e-name" value="${esc(it.name)}">
      ${shopping ? `<label>${t.qty}</label><div id="e-stepper"></div>` : ""}
      ${list.type === "todo" ? `<label>${t.due}</label><input type="date" id="e-due" value="${esc((it.due || "").slice(0, 10))}">
      <label>${t.prio}</label><select id="e-prio">${["high", "normal", "low"].map((k) => `<option value="${k}" ${k === (it.priority || "normal") ? "selected" : ""}>${esc(t.prios[k])}</option>`).join("")}</select>` : ""}
      <label>${t.category}</label><select id="e-cat">${cats.map((c) => `<option value="${esc(c.id)}" ${c.id === it.category_id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
      <label>${t.note}</label><input type="text" id="e-note" value="${esc(it.note || "")}">
      <label class="check"><input type="checkbox" id="e-learn" checked>${t.learn}</label>
      <div class="buttons"><button class="btn danger" id="e-del">${t.delete}</button><span style="flex:1"></span>
        <button class="btn secondary" id="e-cancel">${t.cancel}</button><button class="btn" id="e-save">${t.save}</button></div>
    </div></div>`;
    const q = (s) => modal.querySelector(s);
    let stepper = null;
    if (shopping) {
      stepper = createStepper(document, {});
      stepper.setUnits(units, (u) => this._unitLabel(u));
      stepper.set(it.qty, it.unit_id);
      q("#e-stepper").replaceWith(stepper.el);
    }
    const close = () => { modal.innerHTML = ""; };
    q("#e-cancel").onclick = close;
    q(".overlay").addEventListener("mousedown", (e) => { if (e.target.classList.contains("overlay")) close(); });
    q("#e-del").onclick = async () => { close(); await this._apply([{ op: "delete", item_id: itemId }]); };
    q("#e-save").onclick = async () => {
      const op = { op: "update", item_id: itemId, learn: q("#e-learn").checked, note: q("#e-note").value };
      if (shopping) {
        const st = stepper.get();
        if (st.qty > 0 && st.qty !== it.qty) op.qty = st.qty;
        if (st.unit !== it.unit_id) op.unit_id = st.unit;
      }
      if (q("#e-due") && q("#e-due").value !== (it.due || "").slice(0, 10)) op.due = q("#e-due").value;
      if (q("#e-prio") && q("#e-prio").value !== (it.priority || "normal")) op.priority = q("#e-prio").value;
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
    const ty = this._sset;
    let html = "";
    if (ty === "general") {
      const ids = this._snap.settings?.person_ids || [];
      const all = this._allPeople();
      html += `<div class="card"><h2>${t.people_title}</h2><div class="hint">${esc(t.people_hint)}</div>
        <div class="avs lg">${all.length ? all.map((p) => this._avatar(p, { on: ids.includes(p.id), attr: `data-gp="${esc(p.id)}"` })).join("") : esc(t.no_people)}</div></div>`;
      html += `<div class="card"><h2>${t.backup}</h2><div class="line"><button class="btn small" id="bk-export">${t.export}</button>
        <button class="btn small secondary" id="bk-import">${t.import}</button><input type="file" id="bk-file" accept="application/json,.json" hidden></div></div>`;
      return html;
    }
    const lists = this._snap.lists.filter((l) => l.type === ty);
    const people = this._people();
    html += `<div class="card"><h2>${t.lists} · ${esc(t.rub[ty])}</h2>`;
    lists.forEach((l, i) => {
      html += `<div class="line" data-list-row="${esc(l.id)}"><button class="icon" data-list-up title="${t.up}" ${i === 0 ? "disabled" : ""}>▲</button><button class="icon" data-list-down title="${t.down}" ${i === lists.length - 1 ? "disabled" : ""}>▼</button><input type="color" data-list-color value="${esc(this._color(l))}" title="${esc(t.color)}"><input type="text" data-list-name value="${esc(l.name)}">
        <span title="${esc(t.cleanup)}">🧹</span><input type="number" min="0" style="width:70px" data-list-cleanup value="${esc(l.cleanup_days)}" title="${esc(t.cleanup)}">
        ${ty !== "shopping" ? `<button class="icon" data-list-tpl title="${esc(t.save_tpl)}">💾</button>` : ""}
        <button class="icon" data-list-del title="${t.delete}">🗑</button>
        ${people.length ? `<div class="avs" style="flex-basis:100%" title="${esc(t.assigned)}">${people.map((p) => this._avatar(p, { on: (l.persons || []).includes(p.id), attr: `data-lp="${esc(p.id)}"` })).join("")}</div>` : ""}</div>`;
    });
    const tpls = (this._snap.templates || []).filter((x) => x.type === ty);
    html += `<div class="line"><input type="text" id="nl-name" placeholder="${esc(t.list_name)}">
      ${ty !== "shopping" && tpls.length ? `<select id="nl-tpl"><option value="">${esc(t.no_tpl)}</option>${tpls.map((x) => `<option value="${esc(x.id)}">${esc(x.name)} (${x.count})</option>`).join("")}</select>` : ""}
      <button class="btn small" id="nl-add">${t.new_list}</button></div></div>`;
    if (ty !== "shopping") {
      html += `<div class="card"><h2>${t.templates}</h2>`;
      if (!tpls.length) html += `<div class="hint">${esc(t.no_templates)}</div>`;
      for (const x of tpls) {
        html += `<div class="line" data-tpl-row="${esc(x.id)}"><input type="text" data-tpl-name value="${esc(x.name)}">
          <span class="who">${x.count} ${esc(t.items_n)}</span>
          <button class="icon" data-tpl-del title="${t.delete}">🗑</button></div>`;
      }
      html += `</div>`;
    }
    const cats = this._snap.categories.filter((c) => c.type === ty);
    html += `<div class="card"><h2>${t.categories} · ${esc(t.rub[ty])}</h2>`;
    cats.forEach((c, i) => {
      html += `<div class="line" data-cat-row="${esc(c.id)}"><input type="color" data-cat-color value="${esc(c.color)}">
        <input type="text" data-cat-name value="${esc(c.name)}">
        <button class="icon" data-cat-up title="${t.up}" ${i === 0 ? "disabled" : ""}>▲</button>
        <button class="icon" data-cat-down title="${t.down}" ${i === cats.length - 1 ? "disabled" : ""}>▼</button>
        <button class="icon" data-cat-del title="${t.delete}">🗑</button></div>`;
    });
    html += `<div class="line"><input type="color" id="nc-color" value="#2196F3"><input type="text" id="nc-name" placeholder="${esc(t.cat_name)}" data-type="${ty}">
      <button class="btn small" id="nc-add">${t.add_category}</button></div>
      <div class="line"><button class="btn small secondary" id="restore" data-type="${ty}">${t.restore}</button></div></div>`;
    for (const l of lists) {
      const seq = this._routeSeq(l);
      html += `<div class="card" data-route="${esc(l.id)}"><h2>${t.route} · ${esc(l.name)}</h2><div class="hint">${esc(t.route_hint)}</div>`;
      seq.forEach((c, i) => {
        html += `<div class="line" data-route-cat="${esc(c.id)}"><span class="dot" style="background:${esc(c.color)}"></span><span style="flex:1">${esc(c.name)}</span>
          <button class="icon" data-route-up ${i === 0 ? "disabled" : ""} title="${t.up}">▲</button>
          <button class="icon" data-route-down ${i === seq.length - 1 ? "disabled" : ""} title="${t.down}">▼</button></div>`;
      });
      html += `<div class="line"><button class="btn small secondary" data-route-reset>${t.route_reset}</button></div></div>`;
    }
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
      const move = (dir) => {
        const ids = this._snap.lists.filter((l) => l.type === this._sset).map((l) => l.id);
        const i = ids.indexOf(id), j = i + dir;
        if (j < 0 || j >= ids.length) return;
        [ids[i], ids[j]] = [ids[j], ids[i]];
        this._manage("list_reorder", { list_ids: ids });
      };
      row.querySelector("[data-list-up]").onclick = () => move(-1);
      row.querySelector("[data-list-down]").onclick = () => move(1);
      row.querySelector("[data-list-color]").onchange = (e) => this._manage("list_update", { list_id: id, color: e.target.value });
      row.querySelectorAll("[data-lp]").forEach((b) => b.onclick = () => {
        const cur = (this._snap.lists.find((l) => l.id === id)?.persons || []).filter((p) => p.startsWith("person."));
        const pid = b.dataset.lp;
        this._manage("list_update", { list_id: id, persons: cur.includes(pid) ? cur.filter((p) => p !== pid) : [...cur, pid] });
      });
      const tpl = row.querySelector("[data-list-tpl]");
      if (tpl) tpl.onclick = async () => {
        const name = prompt(t.tpl_name, row.querySelector("[data-list-name]").value);
        if (name && name.trim() && await this._manage("template_save", { list_id: id, name: name.trim() })) this._toast(t.tpl_saved);
      };
    });
    root.querySelectorAll("[data-tpl-row]").forEach((row) => {
      const id = row.dataset.tplRow;
      row.querySelector("[data-tpl-name]").onchange = (e) => this._manage("template_rename", { template_id: id, name: e.target.value });
      row.querySelector("[data-tpl-del]").onclick = () => { if (confirm(t.confirm_tpl)) this._manage("template_delete", { template_id: id }); };
    });
    root.querySelectorAll("[data-gp]").forEach((b) => b.onclick = () => {
      const cur = this._snap.settings?.person_ids || [], pid = b.dataset.gp;
      this._manage("settings_update", { person_ids: cur.includes(pid) ? cur.filter((p) => p !== pid) : [...cur, pid] });
    });
    const tplSel = root.querySelector("#nl-tpl");
    const add = root.querySelector("#nl-add");
    if (add) add.onclick = async () => {
      const name = root.querySelector("#nl-name").value.trim();
      if (name) {
        const res = await this._manage("list_create", { type: this._sset, name, template_id: tplSel?.value || undefined });
        if (res?.id) { this._type = this._sset; localStorage.setItem("clicklist.type", this._type); this._listId = res.id; }
      }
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
    const bkx = root.querySelector("#bk-export");
    if (bkx) bkx.onclick = async () => {
      const data = await this._hass.callWS({ type: "clicklist/export" }).catch((e) => this._toast(e.message));
      if (!data) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: "application/json" }));
      a.download = `clicklist-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    };
    const file = root.querySelector("#bk-file");
    if (file) root.querySelector("#bk-import").onclick = () => file.click();
    if (file) file.onchange = async () => {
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

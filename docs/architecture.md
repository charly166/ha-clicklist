# Architektur

Domain: `clicklist` · Integration vom Typ `service` · `single_config_entry` · `iot_class: local_push`
Abhängigkeiten: `http`, `websocket_api`, `frontend`, `panel_custom`, `todo`.

## Leitprinzipien
1. **Reiner Kern ohne Home Assistant:** Alle Fachlogik (Parser, Lernen, Sortierung, Sync) liegt in `core/` und importiert nichts aus HA → per `pytest` ohne HA-Instanz testbar (wie bei Local List Assist, aber konsequenter).
2. **Dünne HA-Schicht:** `__init__.py`, `todo.py`, `websocket.py`, `services` verdrahten nur.
3. **Ein Schreibpfad:** Panel, Card, Assist/Alexa und Services laufen alle durch denselben `Manager` → gleiche Lernlogik, gleiche Validierung.
4. **Bereiche sind Daten, kein Code:** `shopping`, `packing`, `todo` teilen Kern und UI; Unterschiede stecken in einer kleinen Bereichs-Konfiguration (Standardkategorien, Einheiten-Vorschläge, Features).
5. **Kein Build-Schritt im Frontend:** Plain ES-Module + Web Components, keine Abhängigkeiten außer HA selbst.

## Verzeichnisstruktur
```
custom_components/clicklist/
├── manifest.json · const.py · strings.json
├── __init__.py          # Setup/Unload, Manager anlegen, Plattformen + Panel registrieren
├── config_flow.py       # Einrichtung (keine Pflichtfelder), Options: Sidebar-Eintrag
├── manager.py           # ClickListManager: hält State, wendet Operationen an, speichert, benachrichtigt
├── store.py             # HA-Store-Wrapper, Versionierung, Migrationen, Export/Import
├── todo.py              # eine TodoListEntity pro Liste
├── websocket.py         # WS-Kommandos + Subscription
├── services.yaml        # add_item, check_item, … (für Automationen)
├── panel.py             # Panel + Card-Ressource registrieren
├── core/                # ← KEINE HA-Importe
│   ├── models.py        # dataclasses: Category, Unit, Product, List, Item
│   ├── defaults.py      # Standardkategorien je Bereich/Sprache
│   ├── parser.py        # „3 Bananen", „500g Hack" → (qty, unit, name)
│   ├── learning.py      # Produktgedächtnis: finden, anlegen, Korrektur lernen, Vorschläge
│   ├── ops.py           # add/check/update/delete/merge-Duplikate/cleanup als reine Funktionen
│   ├── sorting.py       # Gruppierung + Reihenfolge nach Kategorie
│   └── sync.py          # Operation-Queue zusammenführen (Last-Write-Wins pro Feld)
├── data/                # Stichwortlisten Produkt→Kategorie (de/en), Einheiten
├── translations/        # de.json, en.json
└── frontend/
    ├── clicklist-panel.js   # Sidebar-Panel (Verwaltung + Listen + Einkaufsmodus)
    ├── clicklist-card.js    # Dashboard-Card
    ├── lib/                 # api.js (WS), store.js (Client-State + Offline-Queue), i18n.js, ui-Bausteine
    └── ...
tests/
├── core/                # pytest, ohne HA
└── ha/                  # pytest-homeassistant-custom-component (todo, websocket, Migration)
```

## Schichten und Datenfluss
```
 Panel / Card ──WS──┐
 Assist / Alexa ─todo.add_item─┐         ┌── todo-Entities (State-Update)
 Automationen ─Services────────┼─► Manager ──► Store (.storage/clicklist)
                               │   │  └── core/ (Parser, Lernen, Ops)
                               └───┴──► Dispatcher-Signal ──► WS-Subscription ──► alle offenen Clients
```
- Der **Manager** ist der einzige Schreiber. Er läuft im Event-Loop, Operationen werden nacheinander angewendet (kein Locking nötig), danach: speichern (verzögert, gebündelt via `Store.async_delay_save`), Entities aktualisieren, Signal senden.
- **Revisionszähler** pro Liste: Clients bekommen Änderungen als Delta (`rev` → Operationen seit `rev`); bei Lücke Vollabzug.

## WebSocket-API (Auszug)
| Kommando | Zweck |
|---|---|
| `clicklist/state` | Vollabzug eines Bereichs (Listen, Kategorien, Einheiten) |
| `clicklist/subscribe` | Push von Deltas/Änderungen |
| `clicklist/apply` | Liste von Operationen anwenden (auch für Offline-Queue), Antwort mit Ergebnis je Op |
| `clicklist/suggest` | Autocomplete (Prefix, Bereich, Liste) inkl. Kategorie/Einheit/Menge |
| `clicklist/category/*`, `clicklist/list/*` | CRUD, „Standards wiederherstellen" |
| `clicklist/export` · `import` | JSON-Backup (nur Admin) |

Rechte: alle angemeldeten Benutzer dürfen Listen bearbeiten; Einstellungen (Kategorien löschen, Import, Listen löschen) nur Admins. `added_by` kommt aus dem HA-Benutzerkontext.

## Home-Assistant-Anbindung
- **todo-Entities:** Eine pro Liste, `unique_id = list.id`, Name = Listenname → Assist versteht „Füge Milch zur Einkaufsliste hinzu". Entities werden bei Listenänderungen dynamisch angelegt/entfernt.
  Zuordnung: `summary` = „Bananen (3 Stk.)", `status`, `description` = Notiz. Eingehende `todo.add_item`-Texte laufen durch `parser` + `learning`.
- **Alexa:** läuft über die HA-todo-Liste (Alexa-Integration/Cloud) → nutzt dieselbe Entity; kein Sonderpfad.
- **Services:** `clicklist.add_item`, `check_item`, `remove_item`, `clear_checked` für Automationen.
- **Aufräumen:** Zeitgesteuert (`async_track_time_interval`, stündlich) nach `List.cleanup_days`.

## Frontend
- **Panel** (Sidebar): Listenauswahl, Hinzufügen-Zeile mit Autocomplete und Chips, nach Kategorie gruppierte und eingefärbte Liste, Einkaufsmodus (große Zeilen, nur Abhaken), Einstellungen (Kategorien, Listen, Backup).
- **Card:** kompakte Ansicht einer Liste fürs Dashboard (Hinzufügen + Abhaken), nutzt dieselbe `lib/`.
- **Client-State** (`lib/store.js`): lokale Kopie + Operation-Queue in IndexedDB; optimistische Updates, Abgleich per `clicklist/apply`.
- **Theme:** nutzt HA-CSS-Variablen (hell/dunkel automatisch); Kategoriefarben als Akzent mit Kontrastprüfung.
- **i18n:** de/en über HA-Sprache.

## Offline – ehrliche Einordnung
- **Stufe 1 (MVP):** Verbindungsabbruch *während* der Nutzung (Funkloch im Laden): Panel bleibt bedienbar, Änderungen werden in die Queue geschrieben und beim Reconnect gesendet. Statusanzeige (verbunden / wartet / offline).
- **Stufe 2 (später):** Kaltstart ganz ohne Verbindung. Das Panel lebt im HA-Frontend und lädt ohne Verbindung nicht; dafür bräuchte es eine eigenständige PWA (eigener Pfad, Service Worker, Token-Handling). Aufwand und Auth-Fragen sind erheblich – daher bewusst nach dem MVP.

## Persistenz
- `.storage/clicklist` (JSON, `version` + `minor_version`), Migrationen als Funktionen `v1→v2 …` mit Tests.
- Ein Dokument reicht für private Größenordnungen (Tausende Items); Abgehaktes wird aufgeräumt, Produktgedächtnis wächst langsam.
- Export/Import im selben Format → auch Migrationsweg bei Umbauten.

## Qualitätssicherung
- `ruff`, `pytest` (core + ha), JS-Unit-Tests für `lib/` mit `node --test`.
- CI: Tests, `hassfest`, HACS-Validierung.
- Test auf **hass-test** vor jedem Release (hass-prod nur auf ausdrücklichen Wunsch); Releases in kleinen Patch-Schritten.

## Meilensteine Phase 1 (Einkauf)
| # | Inhalt |
|---|---|
| M1 | `core/` (Models, Parser, Lernen, Ops, Sortierung) + Tests |
| M2 | Store, Manager, Config-Flow, todo-Entities (Assist funktioniert) |
| M3 | WS-API + Panel: Listen, Hinzufügen, Abhaken, Kategorien/Farben |
| M4 | Autocomplete, Chips, Duplikat-Addition, Aufräumen, Einstellungen, Backup |
| M5 | Einkaufsmodus, Live-Sync-Feinschliff, Offline-Queue (Stufe 1) |
| M6 | Card, de/en-Texte, README, erster Release |

## Risiken
- Panel-Auth/Reload-Verhalten in der iOS-Companion-App (früh auf echtem iPhone testen).
- Parser-Qualität für Mengen/Einheiten im Deutschen („1,5 kg", „ein halbes Pfund") – klein anfangen, mit Tests wachsen.
- Entity-Umbenennung: Listenname ändert Entity-ID nicht; Assist-Alias beachten.

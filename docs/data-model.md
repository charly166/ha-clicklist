# Datenmodell (Phase 1: Einkaufslisten)

Speicher: Home-Assistant-`Store` (`.storage/clicklist`), versioniert mit Migrationen.
Alle IDs sind UUIDs, vom Client erzeugbar (wichtig für Offline-Betrieb).

## Überblick

Oberste Ebene ist der **Bereich** (`type`): `shopping` (Einkauf), `packing` (Packliste), `todo` (To-do).
Jeder Bereich hat **eigene** Kategorien und Produkte; Listen und Items gehören über ihre Liste zu genau einem Bereich.
So tauchen „Obst & Gemüse" oder „Bananen" in einer Urlaubs-Packliste nie auf.

```
Bereich (type)
  ├── Category 1───n Product n───1 Unit (global)
  └── List 1───n Item ──> Product / Category (desselben Bereichs)
```

**Pro Bereich:** Categories, Products (= Produktgedächtnis, wirkt über alle Listen des Bereichs).
**Global:** Units.
**Pro Liste:** List-Einstellungen (Kategorie-Reihenfolge) und Items.
Regel: Item, Produkt und Kategorie müssen denselben `type` haben (wird beim Schreiben geprüft).

## Entitäten

### Category
| Feld | Typ | Beschreibung |
|---|---|---|
| id | uuid | |
| type | enum | Bereich: `shopping` · `packing` · `todo` |
| name | str | Anzeigename; bei Standardkategorien Übersetzungs-Key (`default_key`) |
| color | str | Hex, z. B. `#4CAF50` für „Obst & Gemüse" |
| icon | str? | mdi-Icon |
| sort | int | globale Standardreihenfolge |

Standardkategorien je Bereich (de/en):
- **Einkauf:** Obst & Gemüse (grün), Brot & Backwaren, Milch & Käse, Fleisch & Fisch, Tiefkühl, Getränke,
  Vorrat & Konserven, Snacks & Süßes, Haushalt, Drogerie, Sonstiges.
- **Packliste:** Kleidung, Hygiene, Elektronik, Dokumente, Sonstiges.
- **To-do:** Haushalt, Arbeit, Familie, Sonstiges.

**Standards sind nur Vorlage:** Beim ersten Start je Bereich werden die Standardkategorien als normale Einträge
angelegt (`default_key` merkt die Herkunft). Sie lassen sich umbenennen, umfärben, umsortieren und löschen.
Gelöschte Standards landen in `deleted_defaults` (pro Bereich) und kommen bei Updates **nicht** von selbst zurück;
die Aktion „Standards wiederherstellen" legt fehlende Standardkategorien wieder an (bestehende bleiben unverändert).
Produkte einer gelöschten Kategorie werden beim Löschen einer anderen Kategorie (oder „Sonstiges") zugeordnet.

### Unit
| Feld | Typ | Beschreibung |
|---|---|---|
| id | str | `pcs`, `g`, `kg`, `ml`, `l`, `pack` … |
| kind | enum | `count` · `weight` · `volume` |
| step | number | Schrittweite für +/− (Stück 1, g 100, kg 0.5 …) |

### Product (Produktgedächtnis)
| Feld | Typ | Beschreibung |
|---|---|---|
| id | uuid | |
| type | enum | Bereich, muss zur Kategorie passen |
| name | str | Anzeigename („Bananen") |
| key | str | normalisiert (klein, ohne Sonderzeichen) – Suchschlüssel, eindeutig **pro Bereich** |
| aliases | list[str] | weitere Schreibweisen / Spitznamen |
| category_id | uuid | gelernte Kategorie |
| unit_id | str | gelernte Einheit |
| default_qty | number | zuletzt/üblich verwendete Menge |
| use_count | int | Häufigkeit (Autocomplete, Chips) |
| last_used | datetime | Aktualität (Autocomplete, Chips) |

### List
| Feld | Typ | Beschreibung |
|---|---|---|
| id | uuid | |
| type | enum | `shopping` (später `packing`, `todo`) |
| name | str | z. B. „Wocheneinkauf", „Baumarkt" |
| color / icon | str? | |
| category_order | list[uuid]? | optionale Laufweg-Reihenfolge; leer = globale |
| hidden_categories | list[uuid] | in dieser Liste ausgeblendete Kategorien |
| cleanup_days | int | Abgehakte nach X Tagen entfernen (Standard 7, 0 = nie) |
| created_at | datetime | |

### Item
| Feld | Typ | Beschreibung |
|---|---|---|
| id | uuid | client-erzeugt |
| list_id | uuid | |
| product_id | uuid? | Verweis auf Produkt (null = freier Text) |
| name | str | Snapshot des Namens |
| category_id | uuid | Snapshot; abweichend vom Produkt = einmalige Ausnahme |
| qty | number | |
| unit_id | str | |
| note | str? | |
| checked | bool | abgehakt |
| added_by / checked_by | user_id? | HA-Benutzer |
| added_at / checked_at | datetime | |
| updated_at | datetime | für Konfliktauflösung |

Abgehakte Items bleiben als „Erledigt" in der Liste (wiederherstellbar) und fließen in `use_count` ein.

## Lernlogik
1. **Hinzufügen:** Eingabe („3 Bananen", „500g Hack") → Menge/Einheit/Name parsen → `key` bilden → Produkt per
   `key`/Alias suchen.
2. **Treffer:** Kategorie, Einheit und `default_qty` aus dem Produkt übernehmen.
3. **Kein Treffer:** Kategorie per Stichwortliste (de/en) raten, sonst „Sonstiges"; Produkt wird angelegt.
4. **Korrektur:** Ändert der Nutzer Kategorie/Einheit am Item, wird das **Produkt** aktualisiert
   (Standard) – oder nur das Item („nur dieses Mal").
5. **Menge:** `default_qty` wird nach jedem Abhaken auf die zuletzt gekaufte Menge gesetzt.

## Sortierung & Farbe
- Anzeige: Items gruppiert nach Kategorie; Reihenfolge = `List.category_order`, sonst `Category.sort`.
- Innerhalb der Kategorie: alphabetisch (später optional nach Hinzufügezeit).
- Gruppenkopf und Item-Akzent nutzen `Category.color`.

## Home-Assistant-Anbindung
- Pro `List` eine `todo`-Entity (`unique_id` = `list.id`).
  - `summary` = Name (+ Menge/Einheit, z. B. „Bananen (3 Stk.)")
  - `status` = `needs_action` / `completed`
  - `description` = Notiz
- Assist/Alexa-Eingaben über `todo.add_item` laufen durch dieselbe Parser-/Lernlogik.
- Änderungen werden über einen WebSocket-Kanal an alle offenen Panels/Cards gepusht.

## Offline & Sync
- Client hält Kopie der Liste, schreibt Änderungen als Operationen (`add`, `check`, `update`, `delete`) in eine Queue.
- Beim Reconnect: Queue an den Server senden; Konfliktregel **Last-Write-Wins pro Feld** anhand `updated_at`.
- Abhaken gewinnt gegen gleichzeitiges Bearbeiten; Löschen nur, wenn das Item danach nicht geändert wurde.

## Entscheidungen
- Produktgedächtnis gilt **für alle Listen desselben Bereichs**; Bereiche sind getrennt (Einkauf ≠ Packliste ≠ To-do).
- Steht ein Produkt schon offen auf der Liste, wird die **Menge addiert** (mit kurzem Hinweis). Gleiche Einheit vorausgesetzt, sonst zweite Zeile.
- Aufräumen abgehakter Items ist **pro Liste einstellbar** (`List.cleanup_days`, Standard 7, 0 = nie). Das Produktgedächtnis bleibt erhalten.

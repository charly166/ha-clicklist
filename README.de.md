<p align="center"><img src="docs/logo.webp" alt="HA ClickList – Listen einfach verwaltet" width="480"></p>

# HA ClickList

🇬🇧 [English version](README.md)

Einkaufslisten, Packlisten und To-do-Listen für Home Assistant – lokal, schnell und familientauglich. Gedacht als Ersatz für Handy-Apps wie „Buy Me A Pie!".

<p align="center">
  <img src="docs/screenshots/shopping.png" alt="Einkaufsliste mit Kategorien, Listenfarben und Personen" width="49%">
  <img src="docs/screenshots/shopping-mode.png" alt="Einkaufsmodus mit Fortschrittsbalken" width="49%">
</p>
<p align="center">
  <img src="docs/screenshots/packing.png" alt="Packliste mit Fortschritt" width="49%">
  <img src="docs/screenshots/todo.png" alt="ToDo-Liste mit Fälligkeiten" width="49%">
</p>
<p align="center">
  <img src="docs/screenshots/edit-dialog.png" alt="Bearbeiten-Dialog mit Mengen-Stepper" width="49%">
  <img src="docs/screenshots/settings.png" alt="Einstellungen je Rubrik: Listen, Farben, Reihenfolge und Personen" width="49%">
</p>

## Funktionen

- **Drei Rubriken in der Kopfzeile:** 🛒 Einkaufsliste, 🧳 Packliste, ✅ ToDo-Liste – jeweils mit eigenen Listen, Kategorien, Produkten und Vorlagen
- **Mehrere Listen je Rubrik**, jede als native `todo`-Entity (funktioniert mit Assist, Automationen, Alexa über die HA-To-do-Liste). Reihenfolge der Listen per ▲/▼ in den Einstellungen änderbar.
- **Eine Farbe je Liste:** Die Palette wird automatisch vergeben und lässt sich ändern; Buttons, Tabs, Fortschrittsbalken und Kopfzeile nehmen die Listenfarbe als Akzent an
- **Personen:** Listen einer oder mehreren Home-Assistant-Personen zuordnen (kleine anwählbare Foto-Icons wie bei HA-SeriesDB/HA-MoviesDB) und Listen nach Person filtern. Welche Personen erscheinen, wählst du unter *Allgemein*.
- **Produktgedächtnis:** Jedes Produkt merkt sich Kategorie und Einheit – Bananen in Stück, Hack in Gramm. Korrekturen werden gelernt.
- **Farbige Kategorien** (z. B. Obst & Gemüse = grün), je Liste in deinem eigenen Laufweg sortierbar; Namen werden alphabetisch sortiert, Umlaute zählen als Grundbuchstabe (Äpfel unter A)
- **Schnelles Hinzufügen:** `3 Bananen` oder `500 g Hack` tippen oder den Mengen-Stepper (− / +, mit Einheit) neben dem Produktfeld nutzen, auch im Bearbeiten-Dialog; Autocomplete, Chips für Häufiges, doppelte Mengen werden zusammengeführt
- **Einkauf:** große Zeilen, Fortschrittsbalken, Abhaken per Tipp, „Gerade abgehakt" mit Rückgängig, Einkaufsmodus
- **Packliste:** keine Mengen, Fortschrittsbalken, **Zurücksetzen** statt Aufräumen, wiederverwendbare **Vorlagen** (Liste als Vorlage speichern, neue Listen daraus anlegen)
- **ToDo:** Fälligkeit (auch in der `todo`-Entity), Priorität und Notiz; sortiert nach Kategorie, dann Fälligkeit, Priorität, Name; überfällige Einträge werden hervorgehoben; Erledigte bleiben stehen, bis du sie löschst
- **Live-Sync** auf allen Geräten und **Offline-Queue** – Änderungen bei Verbindungsabbruch werden später gesendet
- **Sicherung und Wiederherstellung** als JSON, automatisches Aufräumen abgehakter Artikel (je Einkaufsliste)
- Deutsch und Englisch

## Installation

### HACS / Marketplace (benutzerdefiniertes Repository)
1. HACS (Marketplace) → ⋮ → *Benutzerdefinierte Repositories* → `https://github.com/charly166/ha-clicklist` als **Integration** hinzufügen
2. **HA ClickList** herunterladen, Home Assistant neu starten
3. *Einstellungen → Geräte & Dienste → Integration hinzufügen → HA ClickList*
4. **ClickList** in der Seitenleiste öffnen

### Manuell
`custom_components/clicklist` nach `/config/custom_components/clicklist` kopieren und neu starten.

## Bedienung

- **Panel:** Eintrag *ClickList* in der Seitenleiste. Rubrik in der Kopfzeile wählen, Artikel eintippen, Enter drücken. Kreis antippen = abhaken, Zeile antippen = bearbeiten (Name, Menge, Einheit, Kategorie, Notiz, bei ToDo auch Fälligkeit und Priorität). Mit *Für künftige Einkäufe merken* lernt das Produkt die Änderung.
- **Einstellungen (⚙, nur Administratoren):** Das Zahnrad öffnet die Einstellungen der gerade gewählten Rubrik – Listen (Reihenfolge, Farbe, Name, Personen, Aufräumen, als Vorlage speichern), Vorlagen, Kategorien (umbenennen, umfärben, sortieren, löschen, Standards wiederherstellen) und Laufweg. Unter *Allgemein* stehen die Personenauswahl und die Sicherung.
- **Sprache (Assist):** Der Listenname ist der Entity-Name: *„Füge Milch zur Einkaufsliste hinzu"*. Die `todo`-Entity muss für Assist freigegeben sein.

### Dashboard-Card
Die Card wird automatisch geladen – im Karten-Auswahldialog hinzufügen oder per YAML:

```yaml
type: custom:clicklist-card
list: Einkaufsliste   # Name oder ID, Standard: erste Liste
title: Einkauf        # optional
show_done: false      # optional
```

Sie funktioniert für alle drei Rubriken und übernimmt die Listenfarbe als Akzent.

### Aktionen
Da jede Liste eine `todo`-Entity ist, funktionieren die Standardaktionen `todo.add_item`, `todo.update_item` und `todo.remove_item` und laufen durch dieselbe Lernlogik.

## Entwicklung
Der Kern (`custom_components/clicklist/core/`) kommt ohne Home-Assistant-Importe aus:

```bash
python3 -m unittest discover -s tests -t . -p "test_*.py"   # Python-Kern
node --test tests/js/                                       # Offline-Logik im Frontend
```

Anforderungen, Datenmodell und Architektur stehen in [docs/](docs/), Änderungen im [Changelog](CHANGELOG.md).

## Lizenz
MIT

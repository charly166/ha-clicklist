<p align="center"><img src="docs/logo.webp" alt="HA ClickList – Listen einfach verwaltet" width="480"></p>

# HA ClickList

🇬🇧 [English version](README.md)

Listen für Home Assistant: heute Einkaufslisten, als Nächstes Packlisten und To-dos. Lokal, schnell und familientauglich – gedacht als Ersatz für Handy-Apps wie „Buy Me A Pie!".

> **Status:** früher Release. Einkaufslisten sind nutzbar; Packlisten und To-do-Listen sind geplant.

## Packlisten

Oben im Panel auf **Packliste** umschalten: eigene Kategorien (Kleidung, Hygiene, Elektronik, Dokumente), keine Mengen, Fortschrittsbalken, optionale Personen pro Liste (Filter und Zuordnung), **Zurücksetzen** statt Aufräumen und wiederverwendbare **Vorlagen** (Einstellungen → Packliste als Vorlage speichern, neue Listen daraus anlegen).

## Funktionen
- **Mehrere Einkaufslisten**, jede als native `todo`-Entity (funktioniert mit Assist, Automationen, Alexa über die HA-To-do-Liste)
- **Produktgedächtnis:** Jedes Produkt merkt sich Kategorie und Einheit – Bananen in Stück, Hack in Gramm. Korrekturen werden gelernt.
- **Farbige Kategorien** (z. B. Obst & Gemüse = grün), je Liste in deinem eigenen Laufweg sortierbar
- **Schnelles Hinzufügen:** `3 Bananen` oder `500 g Hack` tippen oder den Mengen-Stepper (− / +, mit Einheit) neben dem Produktfeld nutzen; Autocomplete, Chips für Häufiges, Mengen werden zusammengeführt
- **Einkaufsmodus:** große Zeilen, Fortschrittsbalken, Abhaken per Tipp, „Gerade abgehakt" mit Rückgängig
- **Live-Sync** auf allen Geräten und **Offline-Queue** – Änderungen bei Verbindungsabbruch werden später gesendet
- **Sicherung und Wiederherstellung** als JSON, automatisches Aufräumen abgehakter Artikel (je Liste)
- Deutsch und Englisch

## Installation
### HACS (benutzerdefiniertes Repository)
1. HACS → ⋮ → *Benutzerdefinierte Repositories* → `https://github.com/charly166/ha-clicklist` als **Integration** hinzufügen
2. **HA ClickList** herunterladen, Home Assistant neu starten
3. *Einstellungen → Geräte & Dienste → Integration hinzufügen → HA ClickList*
4. **ClickList** in der Seitenleiste öffnen

### Manuell
`custom_components/clicklist` nach `/config/custom_components/clicklist` kopieren und neu starten.

## Bedienung
- **Panel:** Eintrag *ClickList* in der Seitenleiste. Artikel eintippen, Enter drücken. Kreis antippen = abhaken, Zeile antippen = bearbeiten (Name, Menge, Einheit, Kategorie, Notiz). Mit *Für künftige Einkäufe merken* lernt das Produkt die Änderung.
- **Einkaufsmodus:** Taste 🛒 oben.
- **Einstellungen (⚙, nur Administratoren):** Listen, Kategorien (umbenennen, umfärben, sortieren, löschen, Standards wiederherstellen), Laufweg je Liste, Sicherung.
- **Sprache (Assist):** Der Listenname ist der Entity-Name: *„Füge Milch zur Einkaufsliste hinzu"*. Die `todo`-Entity muss für Assist freigegeben sein.

### Dashboard-Card
Die Card wird automatisch geladen – im Karten-Auswahldialog hinzufügen oder per YAML:

```yaml
type: custom:clicklist-card
list: Einkaufsliste   # Name oder ID, Standard: erste Liste
title: Einkauf        # optional
show_done: false      # optional
```

### Aktionen
Da jede Liste eine `todo`-Entity ist, funktionieren die Standardaktionen `todo.add_item`, `todo.update_item` und `todo.remove_item` und laufen durch dieselbe Lernlogik.

## Entwicklung
Der Kern (`custom_components/clicklist/core/`) kommt ohne Home-Assistant-Importe aus:

```bash
python3 -m unittest discover -s tests -t . -p "test_*.py"   # Python-Kern
node --test tests/js/                                       # Offline-Logik im Frontend
```

Anforderungen, Datenmodell und Architektur stehen in [docs/](docs/).

## Lizenz
MIT

# Changelog

## 0.9.5
- Einstellungen: Kopfzeile schneidet die Rubriken nicht mehr ab (Titel und Rubrik-Leiste teilen den Platz nicht mehr hälftig; bei wenig Platz zeigt nur die aktive Rubrik ihren Namen)
- README mit Screenshots

## 0.9.4
- Kein seitliches Springen mehr zwischen kurzen und langen Listen: Die Scrollleiste bleibt immer sichtbar, die zentrierte Spalte behält ihre Position
- Listen-Tabs wieder mit dem Farbrand links (Farbpunkt aus 0.9.3 zurückgenommen)

## 0.9.3
- Listen-Tabs: gleicher Aufbau für aktive und inaktive Tabs (Farbpunkt statt 5-px-Farbrand links) – kein optischer Versatz mehr zwischen der aktiven und den anderen Listen

## 0.9.2
- Sicherheit: Eintrags-IDs werden serverseitig nur noch als 32 Hex-Zeichen akzeptiert (auch beim Backup-Import), Kategorie- und Listenfarben nur als `#RRGGBB`; im Frontend (Panel und Card) laufen alle IDs und Farben durch `esc()` – verhindert eingeschleustes HTML/Script in fremden Sitzungen
- Der stündliche Aufräum-Lauf und das Speichern beim Entladen laufen jetzt im Event-Loop (`@callback` bzw. `async`) statt in einem Worker-Thread

## 0.9.1
- Sortierung: Umlaute zählen als Grundbuchstabe – „Äpfel“ steht jetzt bei A statt hinter Z (Artikel, Kategorien, Listen, Vorlagen)
- Kopfzeile: Die Rubrik-Leiste überdeckt bei engem Layout nicht mehr das Einkaufswagen-Symbol (Labels richten sich nach der Breite der Kopfzeile)
- README aktualisiert

## 0.9.0
- Reihenfolge der Listen änderbar: ▲/▼ je Liste in den Einstellungen der Rubrik; neue Listen kommen ans Ende

## 0.8.1
- Eintrag bearbeiten: Menge und Einheit mit dem gleichen Stepper (− / Menge / +) wie beim Hinzufügen
- Auswahllisten (Kategorie, Priorität, Vorlage) mit runden Ecken passend zum Design (Chrome/Edge 135+, sonst Standard-Dropdown)

## 0.8.0
- Die drei Rubriken (Einkaufsliste, Packliste, ToDo-Liste) stehen mit Symbol in der Kopfzeile
- Jede Liste hat eine Farbe (Palette automatisch, in den Einstellungen änderbar); Hinzufügen-Button, Tabs und Kopfzeile nehmen sie als Akzent an (Panel und Card)
- Einstellungen getrennt je Rubrik (Listen, Vorlagen, Kategorien, Laufweg) plus „Allgemein“ (Personen, Sicherung)
- Listen lassen sich Home-Assistant-Personen zuordnen (anwählbare Foto-Icons wie bei SeriesDB); Auswahl der erscheinenden Personen unter „Allgemein“; Filter „Listen einer Person“
- Die Personenzuordnung hängt jetzt an der Liste, nicht mehr an einzelnen Einträgen (Feld im Eintrag und in der Card entfernt)

## 0.7.1
- Lovelace-Card für alle Bereiche: Personen, Fälligkeit und Priorität (To-do), Fortschritt, Zurücksetzen (Packliste), Erledigte löschen (To-do)

## 0.7.0
- To-do-Listen: dritter Bereich im Umschalter, eigene Kategorien, Fälligkeitsdatum (auch in der HA-todo-Entität), Priorität, Personen
- Sortierung nach Kategorie, darin nach Fälligkeit, Priorität, Name; überfällige/heutige farbig
- Erledigte bleiben stehen (kein automatisches Aufräumen), manuell löschbar

## 0.6.0
- Packlisten: Bereichs-Umschalter Einkauf | Packliste im Panel, eigene Kategorien (Kleidung, Hygiene, Elektronik, Dokumente), keine Mengen, Fortschrittsanzeige
- Optionales Personen-Feld pro Liste (Filter, Zuordnung beim Hinzufügen und Bearbeiten)
- Liste zurücksetzen statt aufräumen; Vorlagen speichern, umbenennen, löschen und neue Listen daraus anlegen
- Doppelte Einträge in Packlisten werden nicht erneut angelegt

## 0.5.1
- Mengen-Stepper (− / Menge / +) neben dem Produktfeld in Panel und Card, Einheit per Antippen wählbar
- Stepper wird aus dem Produktgedächtnis vorbelegt; Menge im Text („3 Bananen") hat Vorrang
- Neue Produkte in g/ml/kg/l starten mit sinnvoller Menge (500 g statt 1 g)

## 0.5.0
- Dashboard-Card `custom:clicklist-card` (mit Editor, wird automatisch geladen)
- README auf Deutsch und Englisch, Validierung per hassfest und HACS-Action
- Erster Release

## 0.4.0
- Einkaufsmodus, Offline-Queue, idempotentes Hinzufügen

## 0.3.0
- Sicherung/Wiederherstellung, Laufweg pro Liste

## 0.2.0
- WebSocket-API und Sidebar-Panel

## 0.1.0
- Kern, `todo`-Entities, Config-Flow

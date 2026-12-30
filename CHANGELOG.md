# Changelog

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

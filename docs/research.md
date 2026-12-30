# Analyse der Vorbilder

## 1. einkaufslisten-card (misterm2310) – Domain `einkaufsliste`
- Sehr umfangreich (v2.76, ~15k Zeilen Python, manager.py allein 5.7k), HACS-Standard-Repo, MIT, ~40 Sterne, sehr aktiv.
- Eigenes Panel + Custom Card, mehrere Geschäfte als Tabs, Kategorien (auto), Familien-Sync live, Einkaufsmodus (große Zeilen),
  Offline-App, Barcode-Scan, Rezepte/Kochmodus/Wochenplan, Alexa/Grocy/Angebote/Rückrufe/KI, PIN, Gästelink, Statistik.
- Stärken: ausgereifte UX, Geschäfte/Filialen, „war aus"-Logik, Alexa-To-do-Import, deutsch/englisch.
- Schwächen für uns: Feature-Überladung (Rezepte, Angebote, KI, Grocy …), Monolith, nur Einkauf, README mit 100 KB.

## 2. ha-grocery-learning / „Local List Assist" (rynecoop) – Domain `grocery_learning`
- Mittelgroß (~5k Zeilen Python, 3.7k JS), MIT, ~8 Sterne, englisch.
- Mehrere Listen mit Farben, Kategorien mit Reihenfolge (Laufweg), Shopping-Mode, Autocomplete, Frequent-Chips,
  Meals + Wochenplaner, Duplikat-Dialog, „Review & Learn" für Kategorien, Backup/Restore (JSON), Sprach-Phrasen.
- Stärken: mehrere generische Listen, saubere pure Logik-Module mit Unit-Tests, Todo-Entities als Sprach-Schnittstelle.
- Schwächen: nur Englisch, Fokus Lebensmittel, 4.9k-Zeilen `__init__.py`.

## Ideen für HA ClickList
- Mehrere Listen mit **Typ** (Einkauf, To-do, Packliste) statt reiner Einkaufslogik.
- Kategorien/Autocomplete/„Learn" aus beiden, aber schlank; modulare Struktur von Anfang an.
- Native `todo`-Entities pro Liste (Assist/Alexa/Automationen), Live-Sync per WebSocket.
- Packlisten: Vorlagen, Zurücksetzen („alles abhaken rückgängig") statt Löschen.
- Deutsch zuerst, Englisch zusätzlich.

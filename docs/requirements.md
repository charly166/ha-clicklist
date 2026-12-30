# Anforderungen (Stand 2026-12-30)

## Oberfläche
- Sidebar-Panel für die volle Verwaltung + Lovelace-Card fürs Dashboard.

## Bereiche
Oberste Ebene: Einkauf · Packliste · To-do. Jeder Bereich hat eigene Kategorien und Produkte (keine Bananen in der Urlaubs-Packliste).

## Reihenfolge der Umsetzung
1. Einkaufslisten
2. Packlisten
3. To-do-Listen

## Listentypen (MVP)
- Einkaufsliste (Kategorien, Autocomplete, Einkaufsmodus)
- To-do-Liste
- Packliste (Vorlagen, Zurücksetzen statt Löschen)

## Must-haves (Ablösung von „Buy Me A Pie!")
- Schnelles Hinzufügen: Autocomplete, Mengen, häufige Artikel als Chips
- Live-Sync für die ganze Familie
- Sprache / Alexa / Assist
- Offline-Abhaken im Laden, spätere Synchronisation

## Technik
- Pro Liste eine native `todo`-Entity
- Sprachen: Deutsch + Englisch
- Modulare Struktur, kein Monolith; Logik in reinen, testbaren Modulen

## Nicht im Umfang
- Rezepte, Angebote, KI, Grocy

## Einkaufslisten (Phase 1)
- Mehrere Einkaufslisten parallel verwalten (z. B. pro Geschäft/Zweck).
- Aufbau wie bei den Vorbildern: Artikel mit Kategorie und Menge.
- **Produktgedächtnis:** Die Integration merkt sich Produkt → Kategorie (einmal zugeordnet, danach automatisch).
- **Mengeneinheit pro Produkt:** Bananen = Stück, Fleisch = g/kg usw.; die Einheit wird je Produkt gelernt und beim nächsten Mal vorgeschlagen.
- Sortierung der Liste nach Kategorie (Reihenfolge einstellbar).
- Kategorien farblich gekennzeichnet (z. B. „Obst und Gemüse" = grün); Farbe je Kategorie änderbar.

<p align="center"><img src="docs/logo.webp" alt="HA ClickList – Listen einfach verwaltet" width="480"></p>

# HA ClickList

Listen für Home Assistant: To-do-Listen, Einkaufslisten, Packlisten – lokal, schnell, familientauglich.
Soll die iPhone-App „Buy Me A Pie!" ablösen.

> Status: Einkaufslisten in Entwicklung (v0.4.0, noch kein Release). Packlisten und To-dos folgen. Siehe [docs/research.md](docs/research.md) für die Analyse der Vorbilder.

## Funktionen (Einkaufslisten)
- Mehrere Listen, je Liste eine `todo`-Entity (Assist, Automationen)
- Produktgedächtnis: Kategorie und Einheit werden pro Produkt gelernt
- Kategorien farbig und sortierbar, eigener „Laufweg" je Liste
- Autocomplete, Chips für häufige Artikel, Mengen werden zusammengeführt
- Einkaufsmodus: große Zeilen, Fortschrittsbalken, Abhaken per Tipp, „Gerade abgehakt"
- Verbindungsabbruch im Laden: Änderungen werden lokal vorgemerkt und später gesendet
- Sicherung und Wiederherstellung als JSON

## Entwicklung
Der Fachkern (`custom_components/clicklist/core/`) ist frei von Home-Assistant-Importen:

```bash
python3 -m unittest discover -s tests -t . -p "test_*.py"   # Python-Kern
node --test tests/js/                                       # Offline-Logik im Frontend
```

<p align="center"><img src="docs/logo.webp" alt="HA ClickList – Listen einfach verwaltet" width="480"></p>

# HA ClickList

Listen für Home Assistant: To-do-Listen, Einkaufslisten, Packlisten – lokal, schnell, familientauglich.
Soll die iPhone-App „Buy Me A Pie!" ablösen.

> Status: Planung. Siehe [docs/research.md](docs/research.md) für die Analyse der Vorbilder.

## Entwicklung
Der Fachkern (`custom_components/clicklist/core/`) ist frei von Home-Assistant-Importen:

```bash
python3 -m unittest discover -s tests -t . -p "test_*.py"
```

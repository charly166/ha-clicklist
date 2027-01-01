"""Backup/Restore: kompletter Zustand als JSON, mit Prüfung vor dem Einspielen."""

from __future__ import annotations

from typing import Any

from .models import TYPES, ClickListError, Data, valid_color, valid_id

FORMAT = "clicklist-backup"
VERSION = 1


def export_data(data: Data) -> dict[str, Any]:
    return {"format": FORMAT, "version": VERSION, **data.to_dict()}


def validate(data: Data) -> None:
    """Referenzen, IDs und Farben prüfen, damit kein kaputtes oder manipuliertes Backup den Zustand zerstört."""
    for kind, entries in (
        ("Kategorie", data.categories), ("Liste", data.lists), ("Eintrag", data.items),
        ("Produkt", data.products), ("Vorlage", data.templates),
    ):
        for key, entry in entries.items():
            if not valid_id(key) or not valid_id(entry.id) or key != entry.id:
                raise ClickListError(f"{kind}: ungültige ID")
    for cat in data.categories.values():
        if not valid_color(cat.color):
            raise ClickListError(f"Kategorie {cat.name!r}: ungültige Farbe")
    for lst in data.lists.values():
        if lst.color and not valid_color(lst.color):
            raise ClickListError(f"Liste {lst.name!r}: ungültige Farbe")
    for cat in data.categories.values():
        if cat.type not in TYPES:
            raise ClickListError(f"Kategorie {cat.name!r}: unbekannter Bereich {cat.type!r}")
    for lst in data.lists.values():
        if lst.type not in TYPES:
            raise ClickListError(f"Liste {lst.name!r}: unbekannter Bereich {lst.type!r}")
    for tpl in data.templates.values():
        if tpl.type not in TYPES:
            raise ClickListError(f"Vorlage {tpl.name!r}: unbekannter Bereich {tpl.type!r}")
    for prod in data.products.values():
        cat = data.categories.get(prod.category_id)
        if not cat or cat.type != prod.type:
            raise ClickListError(f"Produkt {prod.name!r}: Kategorie fehlt oder gehört zu einem anderen Bereich")
        if prod.unit_id not in data.units:
            raise ClickListError(f"Produkt {prod.name!r}: unbekannte Einheit {prod.unit_id!r}")
    for item in data.items.values():
        lst = data.lists.get(item.list_id)
        if not lst:
            raise ClickListError(f"Eintrag {item.name!r}: Liste fehlt")
        cat = data.categories.get(item.category_id)
        if not cat or cat.type != lst.type:
            raise ClickListError(f"Eintrag {item.name!r}: Kategorie fehlt oder gehört zu einem anderen Bereich")
        if item.unit_id not in data.units:
            raise ClickListError(f"Eintrag {item.name!r}: unbekannte Einheit {item.unit_id!r}")


def parse_backup(raw: Any) -> Data:
    if not isinstance(raw, dict) or raw.get("format") != FORMAT:
        raise ClickListError("Keine gültige ClickList-Sicherung")
    if int(raw.get("version", 0)) > VERSION:
        raise ClickListError("Sicherung stammt von einer neueren Version")
    try:
        data = Data.from_dict(raw)
    except (KeyError, TypeError, ValueError, AttributeError) as err:
        raise ClickListError(f"Sicherung beschädigt: {err!r}") from err
    validate(data)
    return data

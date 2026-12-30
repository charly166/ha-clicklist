"""Standardkategorien und -einheiten. Nur Vorlage: alles ist später editier- und löschbar."""

from __future__ import annotations

from .models import Category, ClickListError, Data, TYPES, Unit, new_id

# key, Farbe, Icon, {sprache: Name}
DEFAULT_CATEGORIES: dict[str, list[tuple[str, str, str, dict[str, str]]]] = {
    "shopping": [
        ("produce", "#4CAF50", "mdi:fruit-cherries", {"de": "Obst & Gemüse", "en": "Fruit & Vegetables"}),
        ("bakery", "#C68B3E", "mdi:bread-slice", {"de": "Brot & Backwaren", "en": "Bread & Bakery"}),
        ("dairy", "#42A5F5", "mdi:cheese", {"de": "Milch & Käse", "en": "Dairy & Cheese"}),
        ("meat_fish", "#E53935", "mdi:food-steak", {"de": "Fleisch & Fisch", "en": "Meat & Fish"}),
        ("frozen", "#4DD0E1", "mdi:snowflake", {"de": "Tiefkühl", "en": "Frozen"}),
        ("drinks", "#26A69A", "mdi:bottle-soda", {"de": "Getränke", "en": "Drinks"}),
        ("pantry", "#8D6E63", "mdi:food-variant", {"de": "Vorrat & Konserven", "en": "Pantry"}),
        ("snacks", "#AB47BC", "mdi:candy", {"de": "Snacks & Süßes", "en": "Snacks & Sweets"}),
        ("household", "#FFA726", "mdi:broom", {"de": "Haushalt", "en": "Household"}),
        ("drugstore", "#EC407A", "mdi:lotion", {"de": "Drogerie", "en": "Drugstore"}),
        ("other", "#9E9E9E", "mdi:dots-horizontal", {"de": "Sonstiges", "en": "Other"}),
    ],
    "packing": [
        ("clothing", "#5C6BC0", "mdi:tshirt-crew", {"de": "Kleidung", "en": "Clothing"}),
        ("hygiene", "#26C6DA", "mdi:toothbrush", {"de": "Hygiene", "en": "Hygiene"}),
        ("electronics", "#FFA726", "mdi:cellphone-charging", {"de": "Elektronik", "en": "Electronics"}),
        ("documents", "#EF5350", "mdi:passport", {"de": "Dokumente", "en": "Documents"}),
        ("other", "#9E9E9E", "mdi:dots-horizontal", {"de": "Sonstiges", "en": "Other"}),
    ],
    "todo": [
        ("household", "#FFA726", "mdi:home", {"de": "Haushalt", "en": "Household"}),
        ("work", "#42A5F5", "mdi:briefcase", {"de": "Arbeit", "en": "Work"}),
        ("family", "#EC407A", "mdi:account-group", {"de": "Familie", "en": "Family"}),
        ("other", "#9E9E9E", "mdi:dots-horizontal", {"de": "Sonstiges", "en": "Other"}),
    ],
}

DEFAULT_UNITS = [
    Unit("pcs", "count", 1),
    Unit("pack", "count", 1),
    Unit("g", "weight", 100),
    Unit("kg", "weight", 0.5),
    Unit("ml", "volume", 100),
    Unit("l", "volume", 0.5),
]


def ensure_units(data: Data) -> None:
    for unit in DEFAULT_UNITS:
        data.units.setdefault(unit.id, Unit(unit.id, unit.kind, unit.step))


def _add_missing(data: Data, type_: str, lang: str, *, respect_deleted: bool) -> list[Category]:
    if type_ not in TYPES:
        raise ClickListError(f"Unbekannter Bereich: {type_}")
    present = {c.default_key for c in data.categories.values() if c.type == type_ and c.default_key}
    deleted = set(data.deleted_defaults.get(type_, [])) if respect_deleted else set()
    base = max((c.sort for c in data.categories.values() if c.type == type_), default=-1) + 1
    created = []
    for index, (key, color, icon, names) in enumerate(DEFAULT_CATEGORIES[type_]):
        if key in present or key in deleted:
            continue
        cat = Category(
            id=new_id(),
            type=type_,
            name=names.get(lang) or names["en"],
            color=color,
            icon=icon,
            sort=base + index,
            default_key=key,
        )
        data.categories[cat.id] = cat
        created.append(cat)
    return created


def ensure_defaults(data: Data, type_: str, lang: str = "de") -> list[Category]:
    """Beim ersten Start eines Bereichs: Standardkategorien anlegen (gelöschte bleiben weg)."""
    ensure_units(data)
    if any(c.type == type_ for c in data.categories.values()) or data.deleted_defaults.get(type_):
        return []
    return _add_missing(data, type_, lang, respect_deleted=True)


def restore_defaults(data: Data, type_: str, lang: str = "de") -> list[Category]:
    """„Standards wiederherstellen": fehlende Standardkategorien neu anlegen, bestehende bleiben."""
    created = _add_missing(data, type_, lang, respect_deleted=False)
    data.deleted_defaults[type_] = []
    return created

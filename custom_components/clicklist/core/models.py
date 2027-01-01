"""Datenmodell (siehe docs/data-model.md)."""

from __future__ import annotations

import re
import uuid
from dataclasses import asdict, dataclass, field, fields
from typing import Any

PRIORITIES = ("high", "normal", "low")
TYPES = ("shopping", "packing", "todo")
LIST_COLORS = ("#039BE5", "#43A047", "#F57C00", "#8E24AA", "#E53935", "#00897B", "#5E35B1", "#D81B60", "#6D4C41", "#546E7A")


_ID_RE = re.compile(r"[0-9a-f]{32}")
_COLOR_RE = re.compile(r"#[0-9a-fA-F]{6}")


def valid_id(value: Any) -> bool:
    """IDs sind immer 32 Hex-Zeichen (new_id); alles andere kommt nicht in den Zustand."""
    return isinstance(value, str) and _ID_RE.fullmatch(value) is not None


def valid_color(value: Any) -> bool:
    return isinstance(value, str) and _COLOR_RE.fullmatch(value) is not None


def check_id(value: Any, what: str = "ID") -> str:
    if not valid_id(value):
        raise ClickListError(f"Ungültige {what}")
    return value


def check_color(value: Any) -> str:
    if not valid_color(value):
        raise ClickListError("Ungültige Farbe (erwartet #RRGGBB)")
    return value


def new_id() -> str:
    return uuid.uuid4().hex


class ClickListError(ValueError):
    """Fachlicher Fehler (ungültige Eingabe, unbekannte ID, …)."""


class _Model:
    def to_dict(self) -> dict[str, Any]:
        return asdict(self)

    @classmethod
    def from_dict(cls, data: dict[str, Any]):
        names = {f.name for f in fields(cls)}
        return cls(**{k: v for k, v in data.items() if k in names})


@dataclass
class Category(_Model):
    id: str
    type: str
    name: str
    color: str = "#9E9E9E"
    icon: str | None = None
    sort: int = 0
    default_key: str | None = None


@dataclass
class Unit(_Model):
    id: str
    kind: str  # count | weight | volume
    step: float = 1.0


@dataclass
class Product(_Model):
    id: str
    type: str
    name: str
    key: str
    category_id: str
    unit_id: str = "pcs"
    default_qty: float = 1.0
    aliases: list[str] = field(default_factory=list)
    use_count: int = 0
    last_used: str | None = None


@dataclass
class ClickList(_Model):
    id: str
    type: str
    name: str
    color: str | None = None
    icon: str | None = None
    category_order: list[str] = field(default_factory=list)
    hidden_categories: list[str] = field(default_factory=list)
    cleanup_days: int = 7
    persons: list[str] = field(default_factory=list)
    sort: int = 0
    created_at: str = ""


@dataclass
class Item(_Model):
    id: str
    list_id: str
    name: str
    category_id: str
    qty: float = 1.0
    unit_id: str = "pcs"
    product_id: str | None = None
    note: str | None = None
    person: str | None = None
    due: str | None = None          # To-do: "YYYY-MM-DD" oder ISO-Zeitpunkt
    priority: str = "normal"        # To-do: high | normal | low
    checked: bool = False
    added_by: str | None = None
    checked_by: str | None = None
    added_at: str = ""
    checked_at: str | None = None
    updated_at: str = ""


@dataclass
class Template(_Model):
    """Vorlage für Packlisten: Gegenstände (Name, Kategorie, Person, Notiz), keine Mengen."""

    id: str
    type: str
    name: str
    items: list[dict[str, Any]] = field(default_factory=list)
    persons: list[str] = field(default_factory=list)


@dataclass
class Data:
    """Gesamter Zustand, der im Store liegt."""

    categories: dict[str, Category] = field(default_factory=dict)
    units: dict[str, Unit] = field(default_factory=dict)
    products: dict[str, Product] = field(default_factory=dict)
    lists: dict[str, ClickList] = field(default_factory=dict)
    items: dict[str, Item] = field(default_factory=dict)
    deleted_defaults: dict[str, list[str]] = field(default_factory=dict)
    templates: dict[str, Template] = field(default_factory=dict)
    settings: dict[str, Any] = field(default_factory=dict)  # z. B. person_ids

    def to_dict(self) -> dict[str, Any]:
        return {
            "categories": [c.to_dict() for c in self.categories.values()],
            "units": [u.to_dict() for u in self.units.values()],
            "products": [p.to_dict() for p in self.products.values()],
            "lists": [x.to_dict() for x in self.lists.values()],
            "items": [i.to_dict() for i in self.items.values()],
            "deleted_defaults": self.deleted_defaults,
            "templates": [t.to_dict() for t in self.templates.values()],
            "settings": self.settings,
        }

    @classmethod
    def from_dict(cls, raw: dict[str, Any]) -> "Data":
        def load(model, key):
            return {o["id"]: model.from_dict(o) for o in raw.get(key, [])}

        return cls(
            categories=load(Category, "categories"),
            units=load(Unit, "units"),
            products=load(Product, "products"),
            lists=load(ClickList, "lists"),
            items=load(Item, "items"),
            deleted_defaults={k: list(v) for k, v in raw.get("deleted_defaults", {}).items()},
            templates=load(Template, "templates"),
            settings=dict(raw.get("settings", {})),
        )

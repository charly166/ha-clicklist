"""Darstellung eines Eintrags als einzeiliger Text (für todo-Entities, Sprachausgabe)."""

from __future__ import annotations

_LABELS = {
    "de": {"pcs": "Stk.", "pack": "Pck.", "g": "g", "kg": "kg", "ml": "ml", "l": "l"},
    "en": {"pcs": "pcs", "pack": "pack", "g": "g", "kg": "kg", "ml": "ml", "l": "l"},
}


def unit_label(unit_id: str, lang: str = "de") -> str:
    return _LABELS.get(lang, _LABELS["en"]).get(unit_id, unit_id)


def qty_text(qty: float) -> str:
    return f"{qty:g}".replace(".", ",")


def format_summary(name: str, qty: float, unit_id: str, lang: str = "de") -> str:
    """„Bananen (3 Stk.)", „Hack (500 g)"; Menge 1 Stück bleibt nur der Name."""
    if qty == 1 and unit_id == "pcs":
        return name
    return f"{name} ({qty_text(qty)} {unit_label(unit_id, lang)})"

"""Freitext → Menge, Einheit, Name: „3 Bananen", „500g Hack", „1,5 kg Mehl", „Milch 2 l"."""

from __future__ import annotations

import re
from dataclasses import dataclass

UNIT_ALIASES = {
    "x": "pcs", "×": "pcs", "stk": "pcs", "st": "pcs", "stück": "pcs", "stueck": "pcs", "pcs": "pcs", "piece": "pcs",
    "pieces": "pcs",
    "g": "g", "gr": "g", "gramm": "g", "gram": "g", "grams": "g",
    "kg": "kg", "kilo": "kg", "kilogramm": "kg",
    "ml": "ml", "milliliter": "ml",
    "l": "l", "liter": "l", "litre": "l", "litres": "l",
    "pck": "pack", "pkg": "pack", "pack": "pack", "packung": "pack", "packungen": "pack", "päckchen": "pack",
    "packs": "pack", "pkt": "pack",
}

_NUM = r"\d+(?:[.,]\d+)?"
_LEADING = re.compile(rf"^(?P<num>{_NUM})\s*(?P<rest>.*)$")
_TRAILING = re.compile(
    rf"^(?P<name>.*?[^\W\d_].*?)\s+\(?(?P<num>{_NUM})\s*(?P<unit>[^\W\d_]+)?\.?\)?$"
)


@dataclass
class ParsedEntry:
    name: str
    qty: float | None = None
    unit_id: str | None = None


def _to_float(text: str) -> float:
    return float(text.replace(",", "."))


def parse_entry(text: str) -> ParsedEntry:
    text = " ".join(text.split())
    if not text:
        return ParsedEntry("")

    m = _LEADING.match(text)
    if m and m.group("rest"):
        qty = _to_float(m.group("num"))
        rest = m.group("rest")
        spaced = text[len(m.group("num"))].isspace()
        first, _, tail = rest.partition(" ")
        unit = UNIT_ALIASES.get(first.casefold())
        if unit and tail.strip():
            return ParsedEntry(tail.strip(), qty, unit)
        if spaced and not unit:
            return ParsedEntry(rest.strip(), qty, None)
        return ParsedEntry(text)  # „7up", „3 l" → ganzer Text ist der Name

    m = _TRAILING.match(text)
    if m:
        unit_word = m.group("unit")
        unit = UNIT_ALIASES.get(unit_word.casefold()) if unit_word else None
        if unit_word is None or unit:
            return ParsedEntry(m.group("name").strip(), _to_float(m.group("num")), unit)

    return ParsedEntry(text)


def parse_for_type(type_: str, text: str) -> ParsedEntry:
    """Einkauf kennt Mengen im Text; Packlisten und To-dos behandeln den ganzen Text als Namen."""
    if type_ == "shopping":
        return parse_entry(text)
    return ParsedEntry(" ".join(text.split()))

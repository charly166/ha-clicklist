"""Anzeige-Reihenfolge: nach Kategorie gruppiert (Laufweg pro Liste), Erledigtes separat."""

from __future__ import annotations

import unicodedata

from .models import Category, ClickListError, Data, Item

_PRIO = {"high": 0, "normal": 1, "low": 2}


def name_key(name: str) -> tuple[str, str]:
    """Sortierschlüssel für Namen: Ä/Ö/Ü/é … zählen wie A/O/U/e (Äpfel steht bei A, nicht hinter Z)."""
    folded = name.casefold()
    base = "".join(ch for ch in unicodedata.normalize("NFD", folded) if not unicodedata.combining(ch))
    return (base, folded)


def item_sort_key(item: Item, type_: str):
    """To-dos: fällig zuerst (ohne Datum zuletzt), dann Priorität, dann Name."""
    name = name_key(item.name)
    if type_ == "todo":
        return (item.due is None, item.due or "", _PRIO.get(item.priority, 1), name)
    return (name,)


def category_sequence(data: Data, list_id: str) -> list[Category]:
    lst = data.lists.get(list_id)
    if not lst:
        raise ClickListError("Unbekannte Liste")
    cats = {c.id: c for c in data.categories.values() if c.type == lst.type}
    ordered = [cats.pop(cid) for cid in lst.category_order if cid in cats]
    ordered += sorted(cats.values(), key=lambda c: (c.sort, name_key(c.name)))
    return ordered


def group_items(data: Data, list_id: str) -> dict:
    """→ {"groups": [{"category": Category, "items": [Item]}], "done": [Item]}"""
    sequence = category_sequence(data, list_id)
    type_ = data.lists[list_id].type
    by_cat: dict[str, list[Item]] = {}
    done: list[Item] = []
    for item in data.items.values():
        if item.list_id != list_id:
            continue
        if item.checked:
            done.append(item)
        else:
            by_cat.setdefault(item.category_id, []).append(item)
    groups = [
        {"category": cat, "items": sorted(by_cat.pop(cat.id), key=lambda i: item_sort_key(i, type_))}
        for cat in sequence
        if cat.id in by_cat
    ]
    done.sort(key=lambda i: i.checked_at or "", reverse=True)
    return {"groups": groups, "done": done}

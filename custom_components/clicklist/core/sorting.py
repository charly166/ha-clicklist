"""Anzeige-Reihenfolge: nach Kategorie gruppiert (Laufweg pro Liste), Erledigtes separat."""

from __future__ import annotations

from .models import Category, ClickListError, Data, Item


def category_sequence(data: Data, list_id: str) -> list[Category]:
    lst = data.lists.get(list_id)
    if not lst:
        raise ClickListError("Unbekannte Liste")
    cats = {c.id: c for c in data.categories.values() if c.type == lst.type}
    ordered = [cats.pop(cid) for cid in lst.category_order if cid in cats]
    ordered += sorted(cats.values(), key=lambda c: (c.sort, c.name.casefold()))
    return ordered


def group_items(data: Data, list_id: str) -> dict:
    """→ {"groups": [{"category": Category, "items": [Item]}], "done": [Item]}"""
    sequence = category_sequence(data, list_id)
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
        {"category": cat, "items": sorted(by_cat.pop(cat.id), key=lambda i: i.name.casefold())}
        for cat in sequence
        if cat.id in by_cat
    ]
    done.sort(key=lambda i: i.checked_at or "", reverse=True)
    return {"groups": groups, "done": done}

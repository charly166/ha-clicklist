"""Fachoperationen auf dem Zustand – reine Funktionen, `now` wird übergeben (testbar)."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta

from . import learning
from .defaults import ensure_defaults
from .models import (
    TYPES, Category, ClickList, ClickListError, Data, Item, new_id,
)
from .parser import ParsedEntry, parse_entry


# ---------- Listen ----------

def create_list(data: Data, type_: str, name: str, now: datetime, *, lang: str = "de", **extra) -> ClickList:
    if type_ not in TYPES:
        raise ClickListError(f"Unbekannter Bereich: {type_}")
    name = name.strip()
    if not name:
        raise ClickListError("Name fehlt")
    ensure_defaults(data, type_, lang)
    lst = ClickList(id=new_id(), type=type_, name=name, created_at=learning.iso(now), **extra)
    data.lists[lst.id] = lst
    return lst


def delete_list(data: Data, list_id: str) -> None:
    _list(data, list_id)
    for item_id in [i.id for i in data.items.values() if i.list_id == list_id]:
        del data.items[item_id]
    del data.lists[list_id]


def _list(data: Data, list_id: str) -> ClickList:
    lst = data.lists.get(list_id)
    if not lst:
        raise ClickListError("Unbekannte Liste")
    return lst


def _item(data: Data, item_id: str) -> Item:
    item = data.items.get(item_id)
    if not item:
        raise ClickListError("Unbekannter Eintrag")
    return item


def _category(data: Data, category_id: str, type_: str) -> Category:
    cat = data.categories.get(category_id)
    if not cat or cat.type != type_:
        raise ClickListError("Kategorie gehört nicht zu diesem Bereich")
    return cat


# ---------- Einträge ----------

@dataclass
class AddResult:
    item: Item
    merged: bool = False        # Menge zu vorhandenem Eintrag addiert
    reopened: bool = False      # abgehakten Eintrag wieder aktiviert
    new_product: bool = False


def add_item(
    data: Data, list_id: str, text: str, now: datetime, *, user: str | None = None,
    qty: float | None = None, unit_id: str | None = None, category_id: str | None = None,
    note: str | None = None, item_id: str | None = None,
    hint_qty: float | None = None, hint_unit: str | None = None,
) -> AddResult:
    """Hinzufügen. `hint_*` (Mengen-Stepper der Oberfläche) gelten nur, wenn der Text keine Menge enthält."""
    lst = _list(data, list_id)
    if item_id and item_id in data.items:  # erneutes Senden (Offline-Queue): idempotent
        return AddResult(data.items[item_id])
    parsed: ParsedEntry = parse_entry(text)
    if parsed.qty is None and hint_qty is not None and hint_unit:
        if hint_unit not in data.units:
            raise ClickListError(f"Unbekannte Einheit: {hint_unit}")
        parsed = ParsedEntry(parsed.name, hint_qty, hint_unit)
    product, created = learning.resolve_product(data, lst.type, parsed, now)
    use_qty = qty if qty is not None else (parsed.qty if parsed.qty is not None else product.default_qty)
    use_unit = unit_id or parsed.unit_id or product.unit_id
    if use_unit not in data.units:
        raise ClickListError(f"Unbekannte Einheit: {use_unit}")
    if use_qty <= 0:
        raise ClickListError("Menge muss größer 0 sein")
    stamp = learning.iso(now)

    existing = next(
        (i for i in data.items.values()
         if i.list_id == list_id and i.product_id == product.id and i.unit_id == use_unit and category_id is None),
        None,
    )
    if existing:
        if existing.checked:
            existing.checked, existing.checked_at, existing.checked_by = False, None, None
            existing.qty = use_qty
            existing.updated_at = stamp
            return AddResult(existing, reopened=True)
        existing.qty = round(existing.qty + use_qty, 3)
        existing.updated_at = stamp
        return AddResult(existing, merged=True)

    cat_id = _category(data, category_id, lst.type).id if category_id else product.category_id
    item = Item(
        id=item_id or new_id(), list_id=list_id, name=product.name, category_id=cat_id,
        qty=use_qty, unit_id=use_unit, product_id=product.id, note=note, added_by=user,
        added_at=stamp, updated_at=stamp,
    )
    data.items[item.id] = item
    return AddResult(item, new_product=created)


def check_item(data: Data, item_id: str, now: datetime, *, user: str | None = None) -> Item:
    item = _item(data, item_id)
    if item.checked:
        return item
    stamp = learning.iso(now)
    item.checked, item.checked_at, item.checked_by, item.updated_at = True, stamp, user, stamp
    product = data.products.get(item.product_id or "")
    if product:
        learning.record_use(product, item.qty, item.unit_id, now)
    return item


def uncheck_item(data: Data, item_id: str, now: datetime) -> Item:
    item = _item(data, item_id)
    item.checked, item.checked_at, item.checked_by = False, None, None
    item.updated_at = learning.iso(now)
    return item


def update_item(
    data: Data, item_id: str, now: datetime, *, qty: float | None = None, unit_id: str | None = None,
    category_id: str | None = None, note: str | None = None, name: str | None = None, learn: bool = True,
) -> Item:
    """Ändern. Mit `learn` merkt sich das Produkt neue Kategorie/Einheit; ohne gilt es nur für diesen Eintrag."""
    item = _item(data, item_id)
    lst = _list(data, item.list_id)
    if name is not None and name.strip() and learning.normalize_key(name) != learning.normalize_key(item.name):
        product, _ = learning.resolve_product(data, lst.type, ParsedEntry(name.strip()), now)
        item.product_id, item.name = product.id, product.name
        item.category_id, item.unit_id = product.category_id, product.unit_id
    product = data.products.get(item.product_id or "")
    if qty is not None:
        if qty <= 0:
            raise ClickListError("Menge muss größer 0 sein")
        item.qty = qty
    if unit_id is not None:
        if unit_id not in data.units:
            raise ClickListError(f"Unbekannte Einheit: {unit_id}")
        item.unit_id = unit_id
    if category_id is not None:
        item.category_id = _category(data, category_id, lst.type).id
    if note is not None:
        item.note = note or None
    if learn and product:
        learning.learn_correction(
            product,
            category_id=item.category_id if category_id is not None else None,
            unit_id=item.unit_id if unit_id is not None else None,
        )
    item.updated_at = learning.iso(now)
    return item


def delete_item(data: Data, item_id: str) -> None:
    _item(data, item_id)
    del data.items[item_id]


def clear_checked(data: Data, list_id: str) -> int:
    _list(data, list_id)
    ids = [i.id for i in data.items.values() if i.list_id == list_id and i.checked]
    for i in ids:
        del data.items[i]
    return len(ids)


def cleanup(data: Data, now: datetime) -> int:
    """Abgehakte Einträge nach `cleanup_days` entfernen (0 = nie). Produktgedächtnis bleibt."""
    removed = 0
    for lst in data.lists.values():
        if lst.cleanup_days <= 0:
            continue
        limit = learning.iso(now - timedelta(days=lst.cleanup_days))
        old = [i.id for i in data.items.values()
               if i.list_id == lst.id and i.checked and (i.checked_at or "") <= limit]
        for i in old:
            del data.items[i]
        removed += len(old)
    return removed


# ---------- Kategorien ----------

def add_category(data: Data, type_: str, name: str, color: str = "#9E9E9E", icon: str | None = None) -> Category:
    if type_ not in TYPES:
        raise ClickListError(f"Unbekannter Bereich: {type_}")
    name = name.strip()
    if not name:
        raise ClickListError("Name fehlt")
    sort = max((c.sort for c in data.categories.values() if c.type == type_), default=-1) + 1
    cat = Category(id=new_id(), type=type_, name=name, color=color, icon=icon, sort=sort)
    data.categories[cat.id] = cat
    return cat


def update_category(data: Data, category_id: str, **changes) -> Category:
    cat = data.categories.get(category_id)
    if not cat:
        raise ClickListError("Unbekannte Kategorie")
    for key in ("name", "color", "icon", "sort"):
        if key in changes and changes[key] is not None:
            setattr(cat, key, changes[key])
    if not cat.name.strip():
        raise ClickListError("Name fehlt")
    return cat


def delete_category(data: Data, category_id: str, move_to: str | None = None) -> None:
    """Löschen; Produkte/Einträge wandern nach `move_to` (Standard: „Sonstiges"). Standards bleiben gelöscht."""
    cat = data.categories.get(category_id)
    if not cat:
        raise ClickListError("Unbekannte Kategorie")
    siblings = [c for c in data.categories.values() if c.type == cat.type and c.id != cat.id]
    if not siblings:
        raise ClickListError("Die letzte Kategorie kann nicht gelöscht werden")
    if move_to:
        target = _category(data, move_to, cat.type)
        if target.id == cat.id:
            raise ClickListError("Ziel-Kategorie ungültig")
    else:
        target = learning.other_category(
            Data(categories={c.id: c for c in siblings}), cat.type
        )
    for p in data.products.values():
        if p.category_id == cat.id:
            p.category_id = target.id
    for i in data.items.values():
        if i.category_id == cat.id:
            i.category_id = target.id
    for lst in data.lists.values():
        lst.category_order = [c for c in lst.category_order if c != cat.id]
        lst.hidden_categories = [c for c in lst.hidden_categories if c != cat.id]
    if cat.default_key:
        deleted = data.deleted_defaults.setdefault(cat.type, [])
        if cat.default_key not in deleted:
            deleted.append(cat.default_key)
    del data.categories[cat.id]

"""Produktgedächtnis: Produkte finden, anlegen, aus Korrekturen lernen, Vorschläge liefern."""

from __future__ import annotations

import re
from datetime import datetime

from .keywords import PACKING_CATEGORY_KEYWORDS, SHOPPING_CATEGORY_KEYWORDS, UNIT_KEYWORDS
from .models import Category, ClickListError, Data, Product, new_id
from .parser import ParsedEntry

# Sinnvolle Startmenge je Einheit, wenn nichts angegeben wurde (500 g Hack statt 1 g)
DEFAULT_QTY = {"g": 500.0, "kg": 1.0, "ml": 500.0, "l": 1.0}

_CLEAN = re.compile(r"[^\w\s-]", re.UNICODE)


def iso(now: datetime) -> str:
    return now.isoformat(timespec="seconds")


def normalize_key(name: str) -> str:
    return " ".join(_CLEAN.sub(" ", name.casefold()).split())


def stem(key: str) -> str:
    """Grobe Pluralglättung (Bananen/Banane → banan); nur zum Vergleichen, nie zum Speichern."""
    if len(key) > 4:
        if key.endswith("en"):
            return key[:-2]
        if key.endswith(("n", "e", "s")):
            return key[:-1]
    return key


def other_category(data: Data, type_: str) -> Category:
    cats = sorted((c for c in data.categories.values() if c.type == type_), key=lambda c: c.sort)
    if not cats:
        raise ClickListError(f"Keine Kategorien im Bereich {type_}")
    return next((c for c in cats if c.default_key == "other"), cats[-1])


def category_by_default_key(data: Data, type_: str, key: str) -> Category | None:
    return next((c for c in data.categories.values() if c.type == type_ and c.default_key == key), None)


def _match_keyword(key: str, keywords: list[str]) -> int:
    """Länge des längsten passenden Stichworts (Wortanfang oder Kompositum-Ende), sonst 0."""
    best = 0
    for token in key.split():
        for kw in keywords:
            if len(kw) > 2 and (token == kw or token.startswith(kw) or token.endswith(kw)):
                best = max(best, len(kw))
            elif len(kw) <= 2 and token == kw:
                best = max(best, len(kw))
    return best


def guess_category(data: Data, type_: str, key: str) -> Category:
    keyword_map = {"shopping": SHOPPING_CATEGORY_KEYWORDS, "packing": PACKING_CATEGORY_KEYWORDS}.get(type_)
    if keyword_map:
        scored = [(_match_keyword(key, kws), ck) for ck, kws in keyword_map.items()]
        score, cat_key = max(scored)
        if score:
            cat = category_by_default_key(data, type_, cat_key)
            if cat:
                return cat
    return other_category(data, type_)


def guess_unit(type_: str, key: str, data: Data) -> str:
    if type_ == "shopping":
        scored = [(_match_keyword(key, kws), u) for u, kws in UNIT_KEYWORDS.items()]
        score, unit = max(scored)
        if score and unit in data.units:
            return unit
    return "pcs"


def find_product(data: Data, type_: str, name: str) -> Product | None:
    key = normalize_key(name)
    if not key:
        return None
    candidates = [p for p in data.products.values() if p.type == type_]
    for p in candidates:
        if p.key == key or key in (normalize_key(a) for a in p.aliases):
            return p
    skey = stem(key)
    for p in candidates:
        if stem(p.key) == skey or skey in (stem(normalize_key(a)) for a in p.aliases):
            return p
    return None


def resolve_product(
    data: Data, type_: str, parsed: ParsedEntry, now: datetime
) -> tuple[Product, bool]:
    """Vorhandenes Produkt liefern oder neu anlegen (Kategorie/Einheit geraten). → (Produkt, neu?)"""
    name = parsed.name.strip()
    if not name:
        raise ClickListError("Name fehlt")
    product = find_product(data, type_, name)
    if product:
        return product, False
    key = normalize_key(name)
    unit = parsed.unit_id or guess_unit(type_, key, data)
    product = Product(
        id=new_id(),
        type=type_,
        name=name[:1].upper() + name[1:],
        key=key,
        category_id=guess_category(data, type_, key).id,
        unit_id=unit,
        default_qty=parsed.qty or DEFAULT_QTY.get(unit, 1.0),
        last_used=iso(now),
    )
    data.products[product.id] = product
    return product, True


def learn_correction(
    product: Product, *, category_id: str | None = None, unit_id: str | None = None
) -> None:
    if category_id:
        product.category_id = category_id
    if unit_id:
        product.unit_id = unit_id


def record_use(product: Product, qty: float, unit_id: str, now: datetime) -> None:
    product.use_count += 1
    product.last_used = iso(now)
    product.default_qty = qty
    product.unit_id = unit_id


def suggest(data: Data, type_: str, prefix: str, limit: int = 8) -> list[Product]:
    """Autocomplete: Produkte, deren Name/Alias (oder ein Wort darin) mit dem Präfix beginnt."""
    pre = normalize_key(prefix)
    if not pre:
        return []
    hits = []
    for p in data.products.values():
        if p.type != type_:
            continue
        names = [p.key, *(normalize_key(a) for a in p.aliases)]
        starts = any(n.startswith(pre) for n in names)
        word = any(w.startswith(pre) for n in names for w in n.split())
        if starts or word:
            hits.append((0 if starts else 1, -p.use_count, p.last_used or "", p))
    hits.sort(key=lambda h: (h[0], h[1], _neg(h[2])))
    return [h[3] for h in hits[:limit]]


def _neg(iso_text: str) -> tuple[int, ...]:
    # jüngste zuerst: String-Vergleich invertieren
    return tuple(-ord(c) for c in iso_text)


def frequent(data: Data, type_: str, exclude_product_ids: set[str], limit: int = 12) -> list[Product]:
    items = [
        p for p in data.products.values()
        if p.type == type_ and p.use_count >= 2 and p.id not in exclude_product_ids
    ]
    items.sort(key=lambda p: (-p.use_count, _neg(p.last_used or "")))
    return items[:limit]

"""API-Logik für Panel/Card: Snapshot, Operationen anwenden, Verwaltung. Frei von HA-Importen."""

from __future__ import annotations

from typing import Any

from . import learning
from .manager import Manager
from .models import ClickListError
from .sorting import name_key


def snapshot(manager: Manager) -> dict[str, Any]:
    d = manager.data
    lists = []
    for lst in sorted(d.lists.values(), key=lambda x: (x.sort, x.created_at, name_key(x.name))):
        view = manager.grouped(lst.id)
        open_products = {i.product_id for g in view["groups"] for i in g["items"] if i.product_id}
        lists.append({
            **lst.to_dict(),
            "view": {
                "groups": [
                    {"category_id": g["category"].id, "item_ids": [i.id for i in g["items"]]}
                    for g in view["groups"]
                ],
                "done": [i.id for i in view["done"]],
            },
            "frequent": [
                product_dict(p) for p in learning.frequent(d, lst.type, open_products)
            ],
        })
    return {
        "lang": manager.lang,
        "lists": lists,
        "categories": [c.to_dict() for c in sorted(d.categories.values(), key=lambda c: (c.type, c.sort))],
        "units": [u.to_dict() for u in d.units.values()],
        "items": [i.to_dict() for i in d.items.values()],
        "settings": d.settings,
        "templates": [
            {"id": t.id, "type": t.type, "name": t.name, "count": len(t.items), "persons": t.persons}
            for t in sorted(d.templates.values(), key=lambda t: name_key(t.name))
        ],
    }


def product_dict(p) -> dict[str, Any]:
    return {"name": p.name, "category_id": p.category_id, "unit_id": p.unit_id, "default_qty": p.default_qty}


def suggest(manager: Manager, list_id: str, prefix: str) -> list[dict[str, Any]]:
    return [product_dict(p) for p in manager.suggest(list_id, prefix)]


def apply_ops(manager: Manager, ops: list[dict[str, Any]], user: str | None = None) -> list[dict[str, Any]]:
    """Mehrere Operationen nacheinander; Fehler einer Operation stoppen die anderen nicht."""
    results = []
    for op in ops:
        try:
            results.append({"ok": True, **_apply_one(manager, op, user)})
        except ClickListError as err:
            results.append({"ok": False, "error": str(err)})
        except (KeyError, TypeError, ValueError) as err:
            results.append({"ok": False, "error": f"Ungültige Operation: {err!r}"})
    return results


def _apply_one(m: Manager, op: dict[str, Any], user: str | None) -> dict[str, Any]:
    kind = op["op"]
    if kind == "add":
        r = m.add_item(
            op["list_id"], op["text"], user=user, qty=op.get("qty"), unit_id=op.get("unit_id"),
            category_id=op.get("category_id"), note=op.get("note"), item_id=op.get("id"),
            hint_qty=op.get("hint_qty"), hint_unit=op.get("hint_unit"), person=op.get("person"),
            due=op.get("due"), priority=op.get("priority"),
        )
        return {"item_id": r.item.id, "merged": r.merged, "reopened": r.reopened, "exists": r.exists}
    if kind == "check":
        return {"item_id": m.check_item(op["item_id"], user=user).id}
    if kind == "uncheck":
        return {"item_id": m.uncheck_item(op["item_id"]).id}
    if kind == "update":
        fields = {k: op[k] for k in ("qty", "unit_id", "category_id", "note", "name", "learn", "person", "due", "priority") if k in op}
        return {"item_id": m.update_item(op["item_id"], **fields).id}
    if kind == "delete":
        m.delete_items([op["item_id"]])
        return {}
    if kind == "reset_list":
        return {"reset": m.reset_list(op["list_id"])}
    if kind == "clear_checked":
        return {"removed": m.clear_checked(op["list_id"])}
    raise ClickListError(f"Unbekannte Operation: {kind}")


def manage(manager: Manager, action: str, data: dict[str, Any]) -> dict[str, Any]:
    """Verwaltung (nur Admins): Listen und Kategorien."""
    if action == "list_create":
        return {"id": manager.create_list(data["type"], data["name"], template_id=data.get("template_id")).id}
    if action == "list_update":
        if "name" in data:
            manager.rename_list(data["list_id"], data["name"])
        extra = {k: data[k] for k in ("color", "icon", "category_order", "hidden_categories", "cleanup_days", "persons") if k in data}
        if extra:
            manager.update_list(data["list_id"], **extra)
        return {}
    if action == "list_reorder":
        manager.reorder_lists([str(i) for i in data["list_ids"]])
        return {}
    if action == "list_delete":
        manager.delete_list(data["list_id"])
        return {}
    if action == "category_add":
        return {"id": manager.add_category(data["type"], data["name"], data.get("color", "#9E9E9E"), data.get("icon")).id}
    if action == "category_update":
        changes = {k: data[k] for k in ("name", "color", "icon", "sort") if k in data}
        manager.update_category(data["category_id"], **changes)
        return {}
    if action == "category_delete":
        manager.delete_category(data["category_id"], data.get("move_to"))
        return {}
    if action == "template_save":
        return {"id": manager.save_template(data["list_id"], data["name"]).id}
    if action == "template_rename":
        manager.rename_template(data["template_id"], data["name"])
        return {}
    if action == "template_delete":
        manager.delete_template(data["template_id"])
        return {}
    if action == "settings_update":
        ids = data.get("person_ids")
        if isinstance(ids, list):
            manager.update_settings(person_ids=[str(i) for i in dict.fromkeys(ids) if str(i).startswith("person.")])
        return {}
    if action == "import":
        manager.import_backup(data["backup"])
        return {}
    if action == "category_restore":
        return {"created": [c.id for c in manager.restore_defaults(data["type"])]}
    raise ClickListError(f"Unbekannte Aktion: {action}")

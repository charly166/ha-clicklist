"""Manager: einziger Schreibpfad. Wendet Operationen an, speichert, benachrichtigt.

Bewusst frei von Home-Assistant-Importen: Speichern und Benachrichtigen werden als Callbacks übergeben.
"""

from __future__ import annotations

from collections.abc import Callable
from datetime import datetime

from . import backup, learning, ops
from .defaults import ensure_defaults, restore_defaults
from .models import Category, ClickList, ClickListError, Data, Item, check_color
from .ops import AddResult
from .sorting import group_items

DEFAULT_LIST_NAME = {"de": "Einkaufsliste", "en": "Shopping list"}


class Manager:
    def __init__(
        self,
        data: Data,
        save: Callable[[], None],
        notify: Callable[[str | None, bool], None],
        lang: str = "de",
        clock: Callable[[], datetime] = datetime.now,
    ) -> None:
        """`notify(list_id, lists_changed)`: list_id=None → alles; lists_changed → Listen kamen/gingen."""
        self.data = data
        self.lang = lang
        self._save = save
        self._notify = notify
        self._clock = clock

    # ---------- Start ----------

    def ensure_initial(self) -> None:
        """Beim ersten Start: Einkaufs-Standards und eine erste Liste anlegen, damit Assist sofort geht."""
        ensure_defaults(self.data, "shopping", self.lang)
        if not self.data.lists:
            ops.create_list(
                self.data, "shopping", DEFAULT_LIST_NAME.get(self.lang, DEFAULT_LIST_NAME["en"]),
                self._clock(), lang=self.lang,
            )
        ops.assign_list_colors(self.data)
        self._save()

    def _changed(self, list_id: str | None = None, *, lists: bool = False) -> None:
        self._save()
        self._notify(list_id, lists)

    # ---------- Lesen ----------

    def get_list(self, list_id: str) -> ClickList:
        lst = self.data.lists.get(list_id)
        if not lst:
            raise ClickListError("Unbekannte Liste")
        return lst

    def items(self, list_id: str) -> list[Item]:
        return [i for i in self.data.items.values() if i.list_id == list_id]

    def grouped(self, list_id: str) -> dict:
        return group_items(self.data, list_id)

    def suggest(self, list_id: str, prefix: str, limit: int = 8):
        return learning.suggest(self.data, self.get_list(list_id).type, prefix, limit)

    # ---------- Listen ----------

    def create_list(self, type_: str, name: str, template_id: str | None = None, **extra) -> ClickList:
        if template_id:
            lst = ops.create_list_from_template(self.data, template_id, name, self._clock(), lang=self.lang)
            if lst.type != type_:
                ops.delete_list(self.data, lst.id)
                raise ClickListError("Vorlage passt nicht zum Bereich")
        else:
            lst = ops.create_list(self.data, type_, name, self._clock(), lang=self.lang, **extra)
        self._changed(lst.id, lists=True)
        return lst

    def rename_list(self, list_id: str, name: str) -> ClickList:
        lst = self.get_list(list_id)
        if not name.strip():
            raise ClickListError("Name fehlt")
        lst.name = name.strip()
        self._changed(list_id, lists=True)
        return lst

    def update_list(self, list_id: str, **changes) -> ClickList:
        lst = self.get_list(list_id)
        if "persons" in changes:
            ops.set_persons(self.data, list_id, changes["persons"], self._clock())
        if changes.get("color"):
            check_color(changes["color"])
        for key in ("color", "icon", "category_order", "hidden_categories", "cleanup_days"):
            if key in changes:
                setattr(lst, key, changes[key])
        self._changed(list_id)
        return lst

    def reorder_lists(self, list_ids: list[str]) -> None:
        ops.reorder_lists(self.data, list_ids)
        self._changed(None, lists=True)

    def update_settings(self, **changes) -> dict:
        self.data.settings.update(changes)
        self._changed(None, lists=True)
        return self.data.settings

    def delete_list(self, list_id: str) -> None:
        ops.delete_list(self.data, list_id)
        self._changed(None, lists=True)

    # ---------- Einträge ----------

    def add_item(self, list_id: str, text: str, user: str | None = None, **kw) -> AddResult:
        result = ops.add_item(self.data, list_id, text, self._clock(), user=user, **kw)
        self._changed(list_id)
        return result

    def check_item(self, item_id: str, user: str | None = None) -> Item:
        item = ops.check_item(self.data, item_id, self._clock(), user=user)
        self._changed(item.list_id)
        return item

    def uncheck_item(self, item_id: str) -> Item:
        item = ops.uncheck_item(self.data, item_id, self._clock())
        self._changed(item.list_id)
        return item

    def update_item(self, item_id: str, **kw) -> Item:
        item = ops.update_item(self.data, item_id, self._clock(), **kw)
        self._changed(item.list_id)
        return item

    def delete_items(self, item_ids: list[str]) -> None:
        touched = set()
        for item_id in item_ids:
            item = self.data.items.get(item_id)
            if item:
                touched.add(item.list_id)
                ops.delete_item(self.data, item_id)
        for list_id in touched:
            self._changed(list_id)

    def reset_list(self, list_id: str) -> int:
        n = ops.reset_list(self.data, list_id, self._clock())
        self._changed(list_id)
        return n

    def clear_checked(self, list_id: str) -> int:
        n = ops.clear_checked(self.data, list_id)
        self._changed(list_id)
        return n

    def cleanup(self) -> int:
        n = ops.cleanup(self.data, self._clock())
        if n:
            self._changed(None)
        return n

    # ---------- Vorlagen ----------

    def save_template(self, list_id: str, name: str):
        tpl = ops.save_template(self.data, list_id, name)
        self._changed(None)
        return tpl

    def rename_template(self, template_id: str, name: str):
        tpl = ops.rename_template(self.data, template_id, name)
        self._changed(None)
        return tpl

    def delete_template(self, template_id: str) -> None:
        ops.delete_template(self.data, template_id)
        self._changed(None)

    # ---------- Kategorien ----------

    def add_category(self, type_: str, name: str, color: str = "#9E9E9E", icon: str | None = None) -> Category:
        cat = ops.add_category(self.data, type_, name, color, icon)
        self._changed(None)
        return cat

    def update_category(self, category_id: str, **changes) -> Category:
        cat = ops.update_category(self.data, category_id, **changes)
        self._changed(None)
        return cat

    def delete_category(self, category_id: str, move_to: str | None = None) -> None:
        ops.delete_category(self.data, category_id, move_to)
        self._changed(None)

    def restore_defaults(self, type_: str) -> list[Category]:
        created = restore_defaults(self.data, type_, self.lang)
        self._changed(None)
        return created

    # ---------- Backup ----------

    def export_backup(self) -> dict:
        return backup.export_data(self.data)

    def import_backup(self, raw) -> None:
        """Ersetzt den gesamten Zustand (erst prüfen, dann übernehmen)."""
        new = backup.parse_backup(raw)
        self.data.categories = new.categories
        self.data.units = new.units
        self.data.products = new.products
        self.data.lists = new.lists
        self.data.items = new.items
        self.data.deleted_defaults = new.deleted_defaults
        self.data.templates = new.templates
        self.data.settings = new.settings
        self.ensure_initial()
        self._changed(None, lists=True)

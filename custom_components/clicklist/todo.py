"""todo-Entities: eine pro Liste (Assist, Alexa, Automationen schreiben über dieselbe Lernlogik)."""

from __future__ import annotations

from datetime import date, datetime

from homeassistant.components.todo import (
    TodoItem,
    TodoItemStatus,
    TodoListEntity,
    TodoListEntityFeature,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import ClickListConfigEntry
from .const import DOMAIN, SIGNAL_LISTS, SIGNAL_UPDATED
from .core.format import format_summary
from .core.manager import Manager
from .core.models import ClickListError
from .core.parser import parse_for_type

ICONS = {"shopping": "mdi:cart", "packing": "mdi:bag-suitcase", "todo": "mdi:format-list-checks"}


async def async_setup_entry(
    hass: HomeAssistant, entry: ClickListConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    manager = entry.runtime_data
    known: set[str] = set()

    @callback
    def sync_lists() -> None:
        new = [ClickListTodo(manager, lid) for lid in manager.data.lists if lid not in known]
        known.update(e.list_id for e in new)
        if new:
            async_add_entities(new)
        gone = known - set(manager.data.lists)
        if gone:
            registry = er.async_get(hass)
            for list_id in gone:
                entity_id = registry.async_get_entity_id("todo", DOMAIN, list_id)
                if entity_id:
                    registry.async_remove(entity_id)
            known.difference_update(gone)

    sync_lists()
    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_LISTS, sync_lists))


def _parse_due(value: str | None) -> date | datetime | None:
    if not value:
        return None
    return date.fromisoformat(value) if len(value) == 10 else datetime.fromisoformat(value)


def _format_due(value: date | datetime | None) -> str | None:
    if value is None:
        return None
    return value.isoformat()


class ClickListTodo(TodoListEntity):
    _attr_should_poll = False
    _BASE_FEATURES = (
        TodoListEntityFeature.CREATE_TODO_ITEM
        | TodoListEntityFeature.UPDATE_TODO_ITEM
        | TodoListEntityFeature.DELETE_TODO_ITEM
        | TodoListEntityFeature.SET_DESCRIPTION_ON_ITEM
    )
    _DUE_FEATURES = TodoListEntityFeature.SET_DUE_DATE_ON_ITEM | TodoListEntityFeature.SET_DUE_DATETIME_ON_ITEM

    @property
    def supported_features(self) -> TodoListEntityFeature:
        lst = self._manager.data.lists.get(self.list_id)
        return self._BASE_FEATURES | (self._DUE_FEATURES if lst and lst.type == "todo" else TodoListEntityFeature(0))

    def __init__(self, manager: Manager, list_id: str) -> None:
        self._manager = manager
        self.list_id = list_id
        self._attr_unique_id = list_id

    @property
    def name(self) -> str:
        lst = self._manager.data.lists.get(self.list_id)
        return lst.name if lst else "ClickList"

    @property
    def icon(self) -> str:
        lst = self._manager.data.lists.get(self.list_id)
        return ICONS.get(lst.type if lst else "", "mdi:format-list-checks")

    @property
    def todo_items(self) -> list[TodoItem]:
        grouped = self._manager.grouped(self.list_id)
        ordered = [i for g in grouped["groups"] for i in g["items"]] + grouped["done"]
        lang = self._manager.lang
        return [
            TodoItem(
                uid=i.id,
                summary=format_summary(i.name, i.qty, i.unit_id, lang),
                status=TodoItemStatus.COMPLETED if i.checked else TodoItemStatus.NEEDS_ACTION,
                description=i.note,
                due=_parse_due(i.due),
            )
            for i in ordered
        ]

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(async_dispatcher_connect(self.hass, SIGNAL_UPDATED, self._handle_update))

    @callback
    def _handle_update(self, list_id: str | None) -> None:
        if list_id is None or list_id == self.list_id:
            self.async_write_ha_state()

    async def async_create_todo_item(self, item: TodoItem) -> None:
        try:
            result = self._manager.add_item(
                self.list_id, item.summary or "", note=item.description or None, due=_format_due(item.due)
            )
            if item.status == TodoItemStatus.COMPLETED:
                self._manager.check_item(result.item.id)
        except ClickListError as err:
            raise ServiceValidationError(str(err)) from err

    async def async_update_todo_item(self, item: TodoItem) -> None:
        current = self._manager.data.items.get(item.uid or "")
        if not current:
            raise ServiceValidationError("Eintrag nicht gefunden")
        try:
            changes: dict = {"note": item.description or ""}
            lst0 = self._manager.data.lists.get(self.list_id)
            if lst0 and lst0.type == "todo":
                changes["due"] = _format_due(item.due) or ""
            shown = format_summary(current.name, current.qty, current.unit_id, self._manager.lang)
            if item.summary and item.summary != shown:
                lst = self._manager.data.lists.get(self.list_id)
                parsed = parse_for_type(lst.type if lst else "shopping", item.summary)
                changes.update(name=parsed.name)
                if parsed.qty is not None:
                    changes.update(qty=parsed.qty, unit_id=parsed.unit_id)
            self._manager.update_item(current.id, **changes)
            done = item.status == TodoItemStatus.COMPLETED
            if done and not current.checked:
                self._manager.check_item(current.id)
            elif not done and current.checked:
                self._manager.uncheck_item(current.id)
        except ClickListError as err:
            raise ServiceValidationError(str(err)) from err

    async def async_delete_todo_items(self, uids: list[str]) -> None:
        self._manager.delete_items(uids)

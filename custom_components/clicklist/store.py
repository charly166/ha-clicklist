"""Persistenz im Home-Assistant-Store (.storage/clicklist)."""

from __future__ import annotations

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import SAVE_DELAY, STORAGE_KEY, STORAGE_VERSION
from .core.models import Data


class ClickListStore:
    def __init__(self, hass: HomeAssistant) -> None:
        self._store: Store[dict] = Store(hass, STORAGE_VERSION, STORAGE_KEY)

    async def async_load(self) -> Data:
        raw = await self._store.async_load()
        return Data.from_dict(raw) if raw else Data()

    def schedule_save(self, data: Data) -> None:
        self._store.async_delay_save(data.to_dict, SAVE_DELAY)

    async def async_save_now(self, data: Data) -> None:
        await self._store.async_save(data.to_dict())

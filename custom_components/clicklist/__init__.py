"""HA ClickList – Listen für Home Assistant (Einkauf, später Packlisten und To-dos)."""

from __future__ import annotations

from datetime import timedelta

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.util import dt as dt_util

from .const import DOMAIN, SIGNAL_LISTS, SIGNAL_UPDATED
from .core.manager import Manager
from .store import ClickListStore

PLATFORMS = ["todo"]

type ClickListConfigEntry = ConfigEntry[Manager]


async def async_setup_entry(hass: HomeAssistant, entry: ClickListConfigEntry) -> bool:
    store = ClickListStore(hass)
    data = await store.async_load()
    lang = "de" if hass.config.language.startswith("de") else "en"

    @callback
    def notify(list_id: str | None, lists_changed: bool) -> None:
        if lists_changed:
            async_dispatcher_send(hass, SIGNAL_LISTS)
        async_dispatcher_send(hass, SIGNAL_UPDATED, list_id)

    manager = Manager(data, lambda: store.schedule_save(data), notify, lang, dt_util.utcnow)
    manager.ensure_initial()
    manager.cleanup()
    entry.runtime_data = manager

    entry.async_on_unload(
        async_track_time_interval(hass, lambda _now: manager.cleanup(), timedelta(hours=1))
    )
    entry.async_on_unload(lambda: store.async_save_now(data))

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ClickListConfigEntry) -> bool:
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)

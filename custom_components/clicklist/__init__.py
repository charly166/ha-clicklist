"""HA ClickList – Listen für Home Assistant (Einkauf, später Packlisten und To-dos)."""

from __future__ import annotations

from datetime import timedelta

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
import homeassistant.helpers.config_validation as cv
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.loader import async_get_integration
from homeassistant.util import dt as dt_util

from . import panel, websocket
from .const import DOMAIN, SIGNAL_LISTS, SIGNAL_UPDATED
from .core.manager import Manager
from .store import ClickListStore

PLATFORMS = ["todo"]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

type ClickListConfigEntry = ConfigEntry[Manager]


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    websocket.async_register(hass)
    await panel.async_register_static(hass)
    return True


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

    @callback
    def _hourly_cleanup(_now) -> None:
        # @callback: läuft im Event-Loop; cleanup() ändert gemeinsame Daten und sendet Dispatcher-Signale
        manager.cleanup()

    entry.async_on_unload(async_track_time_interval(hass, _hourly_cleanup, timedelta(hours=1)))
    async def _save_on_unload() -> None:
        await store.async_save_now(data)

    entry.async_on_unload(_save_on_unload)

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    version = (await async_get_integration(hass, DOMAIN)).version
    await panel.async_register_panel(hass, str(version))
    panel.async_register_card(hass, str(version))

    def _unregister() -> None:
        panel.async_remove_panel(hass)
        panel.async_remove_card(hass, str(version))

    entry.async_on_unload(_unregister)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ClickListConfigEntry) -> bool:
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)

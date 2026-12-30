"""WebSocket-API für Panel und Card."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import DOMAIN, SIGNAL_UPDATED
from .core import api
from .core.manager import Manager
from .core.models import ClickListError


def _manager(hass: HomeAssistant) -> Manager | None:
    for entry in hass.config_entries.async_entries(DOMAIN):
        if getattr(entry, "runtime_data", None) is not None:
            return entry.runtime_data
    return None


def _require(hass: HomeAssistant, connection, msg) -> Manager | None:
    manager = _manager(hass)
    if manager is None:
        connection.send_error(msg["id"], "not_loaded", "HA ClickList ist nicht geladen")
    return manager


@callback
def async_register(hass: HomeAssistant) -> None:
    for handler in (ws_state, ws_subscribe, ws_apply, ws_suggest, ws_manage, ws_export):
        websocket_api.async_register_command(hass, handler)


@websocket_api.websocket_command({vol.Required("type"): "clicklist/state"})
@callback
def ws_state(hass: HomeAssistant, connection, msg) -> None:
    if (manager := _require(hass, connection, msg)) is not None:
        connection.send_result(msg["id"], api.snapshot(manager))


@websocket_api.websocket_command({vol.Required("type"): "clicklist/subscribe"})
@callback
def ws_subscribe(hass: HomeAssistant, connection, msg) -> None:
    if (manager := _require(hass, connection, msg)) is None:
        return

    @callback
    def forward(_list_id: str | None = None) -> None:
        connection.send_message(websocket_api.event_message(msg["id"], api.snapshot(manager)))

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(hass, SIGNAL_UPDATED, forward)
    connection.send_result(msg["id"])
    forward()


@websocket_api.websocket_command(
    {vol.Required("type"): "clicklist/apply", vol.Required("ops"): [dict]}
)
@callback
def ws_apply(hass: HomeAssistant, connection, msg) -> None:
    if (manager := _require(hass, connection, msg)) is not None:
        user = connection.user.name if connection.user else None
        connection.send_result(msg["id"], {"results": api.apply_ops(manager, msg["ops"], user)})


@websocket_api.websocket_command(
    {vol.Required("type"): "clicklist/suggest", vol.Required("list_id"): str, vol.Required("prefix"): str}
)
@callback
def ws_suggest(hass: HomeAssistant, connection, msg) -> None:
    if (manager := _require(hass, connection, msg)) is None:
        return
    try:
        connection.send_result(msg["id"], {"suggestions": api.suggest(manager, msg["list_id"], msg["prefix"])})
    except ClickListError as err:
        connection.send_error(msg["id"], "invalid", str(err))


@websocket_api.require_admin
@websocket_api.websocket_command(
    {vol.Required("type"): "clicklist/manage", vol.Required("action"): str, vol.Optional("data", default={}): dict}
)
@callback
def ws_manage(hass: HomeAssistant, connection, msg) -> None:
    if (manager := _require(hass, connection, msg)) is None:
        return
    data: dict[str, Any] = msg["data"]
    try:
        connection.send_result(msg["id"], api.manage(manager, msg["action"], data))
    except ClickListError as err:
        connection.send_error(msg["id"], "invalid", str(err))
    except (KeyError, TypeError, ValueError) as err:
        connection.send_error(msg["id"], "invalid", f"Ungültige Angaben: {err!r}")


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "clicklist/export"})
@callback
def ws_export(hass: HomeAssistant, connection, msg) -> None:
    if (manager := _require(hass, connection, msg)) is not None:
        connection.send_result(msg["id"], manager.export_backup())

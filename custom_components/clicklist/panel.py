"""Sidebar-Panel registrieren und das Frontend ausliefern."""

from __future__ import annotations

from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant

from .const import DOMAIN, FRONTEND_URL, PANEL_PATH

_FRONTEND_DIR = Path(__file__).parent / "frontend"


async def async_register_static(hass: HomeAssistant) -> None:
    await hass.http.async_register_static_paths(
        [StaticPathConfig(FRONTEND_URL, str(_FRONTEND_DIR), cache_headers=False)]
    )


async def async_register_panel(hass: HomeAssistant, version: str) -> None:
    await panel_custom.async_register_panel(
        hass,
        webcomponent_name="clicklist-panel",
        frontend_url_path=PANEL_PATH,
        module_url=f"{FRONTEND_URL}/clicklist-panel.js?v={version}",
        sidebar_title="ClickList",
        sidebar_icon="mdi:clipboard-check-outline",
        require_admin=False,
        config={},
        embed_iframe=False,
    )


def async_remove_panel(hass: HomeAssistant) -> None:
    frontend.async_remove_panel(hass, PANEL_PATH)


def _card_url(version: str) -> str:
    return f"{FRONTEND_URL}/clicklist-card.js?v={version}"


def async_register_card(hass: HomeAssistant, version: str) -> None:
    """Card auf allen Dashboards verfügbar machen (ohne manuelle Ressource)."""
    frontend.add_extra_js_url(hass, _card_url(version))


def async_remove_card(hass: HomeAssistant, version: str) -> None:
    frontend.remove_extra_js_url(hass, _card_url(version))

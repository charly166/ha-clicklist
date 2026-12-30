"""Konstanten für HA ClickList."""

DOMAIN = "clicklist"
STORAGE_KEY = "clicklist"
STORAGE_VERSION = 1
SAVE_DELAY = 2  # Sekunden, Änderungen werden gebündelt gespeichert

SIGNAL_UPDATED = f"{DOMAIN}_updated"  # Argument: list_id oder None (alles)
SIGNAL_LISTS = f"{DOMAIN}_lists"  # Listen kamen oder gingen

FRONTEND_URL = f"/{DOMAIN}_static"
PANEL_PATH = "clicklist"

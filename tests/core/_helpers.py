import sys
from datetime import datetime, timedelta
from pathlib import Path

# core/ ist HA-frei: direkt als Top-Level-Paket laden, ohne custom_components/clicklist/__init__.py
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "custom_components" / "clicklist"))

from core import learning, ops  # noqa: E402
from core.models import Data  # noqa: E402

T0 = datetime(2026, 12, 30, 12, 0, 0)


def later(**kw):
    return T0 + timedelta(**kw)


def make(type_="shopping", name="Wocheneinkauf"):
    data = Data()
    lst = ops.create_list(data, type_, name, T0)
    return data, lst


def cat(data, type_, default_key):
    return learning.category_by_default_key(data, type_, default_key)

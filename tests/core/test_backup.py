import copy
import json
import unittest

from tests.core._helpers import *  # noqa: F401,F403
from core import api, backup
from core.manager import Manager
from core.models import ClickListError, Data


def fresh():
    m = Manager(Data(), lambda: None, lambda *_: None, "de", lambda: T0)
    m.ensure_initial()
    return m


class BackupTest(unittest.TestCase):
    def test_roundtrip_restores_everything(self):
        m = fresh()
        lid = next(iter(m.data.lists))
        api.apply_ops(m, [{"op": "add", "list_id": lid, "text": t} for t in ("3 Bananen", "Milch")])
        raw = json.loads(json.dumps(m.export_backup()))
        other = fresh()
        other.import_backup(raw)
        self.assertEqual(other.data.to_dict(), m.data.to_dict())

    def test_import_rejects_markup_ids_and_colors(self):
        m = fresh()
        lid = next(iter(m.data.lists))
        api.apply_ops(m, [{"op": "add", "list_id": lid, "text": "Milch"}])
        good = json.loads(json.dumps(m.export_backup()))

        def tampered(edit):
            raw = copy.deepcopy(good)
            edit(raw)
            with self.assertRaises(ClickListError):
                fresh().import_backup(raw)

        def item_id(raw):
            raw["items"][0]["id"] = '"><img src=x onerror=alert(1)>'

        def cat_color(raw):
            raw["categories"][0]["color"] = "red;background:url(x)"

        def list_color(raw):
            raw["lists"][0]["color"] = '"><svg onload=1>'

        def cat_id(raw):
            old = raw["categories"][0]["id"]
            for section in ("products", "items"):
                for e in raw[section]:
                    if e["category_id"] == old:
                        e["category_id"] = "x<y"
            raw["categories"][0]["id"] = "x<y"

        for edit in (item_id, cat_color, list_color, cat_id):
            tampered(edit)

    def test_import_replaces_existing_state(self):
        src = fresh()
        src.create_list("packing", "Urlaub")
        dst = fresh()
        dst.import_backup(src.export_backup())
        self.assertEqual(sorted(l.name for l in dst.data.lists.values()), ["Einkaufsliste", "Urlaub"])

    def test_rejects_garbage_and_keeps_state(self):
        m = fresh()
        before = copy.deepcopy(m.data.to_dict())
        for bad in (None, [], {"format": "x"}, {"format": backup.FORMAT, "version": 99}):
            with self.assertRaises(ClickListError):
                m.import_backup(bad)
        self.assertEqual(m.data.to_dict(), before)

    def test_rejects_broken_references(self):
        m = fresh()
        lid = next(iter(m.data.lists))
        api.apply_ops(m, [{"op": "add", "list_id": lid, "text": "Milch"}])
        raw = json.loads(json.dumps(m.export_backup()))
        raw["items"][0]["list_id"] = "gone"
        before = copy.deepcopy(m.data.to_dict())
        with self.assertRaises(ClickListError):
            m.import_backup(raw)
        self.assertEqual(m.data.to_dict(), before)
        raw2 = json.loads(json.dumps(m.export_backup()))
        raw2["items"][0]["category_id"] = "gone"
        with self.assertRaises(ClickListError):
            m.import_backup(raw2)
        raw3 = {"format": backup.FORMAT, "version": 1, "lists": [{"nope": 1}]}
        with self.assertRaises(ClickListError):
            m.import_backup(raw3)

    def test_import_via_api_notifies(self):
        events = []
        m = Manager(Data(), lambda: None, lambda l, c: events.append((l, c)), "de", lambda: T0)
        m.ensure_initial()
        api.manage(m, "import", {"backup": m.export_backup()})
        self.assertEqual(events[-1], (None, True))


if __name__ == "__main__":
    unittest.main()

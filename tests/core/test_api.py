import json
import unittest

from tests.core._helpers import *  # noqa: F401,F403
from core import api
from core.manager import Manager
from core.models import Data


class ApiTest(unittest.TestCase):
    def setUp(self):
        self.m = Manager(Data(), lambda: None, lambda *_: None, "de", lambda: T0)
        self.m.ensure_initial()
        self.lid = next(iter(self.m.data.lists))

    def test_apply_add_check_update_delete(self):
        r = api.apply_ops(self.m, [{"op": "add", "list_id": self.lid, "text": "3 Bananen"}], "Markus")
        self.assertTrue(r[0]["ok"])
        iid = r[0]["item_id"]
        self.assertEqual(self.m.data.items[iid].added_by, "Markus")
        r = api.apply_ops(self.m, [
            {"op": "update", "item_id": iid, "qty": 5},
            {"op": "check", "item_id": iid},
            {"op": "uncheck", "item_id": iid},
            {"op": "delete", "item_id": iid},
        ])
        self.assertTrue(all(x["ok"] for x in r), r)
        self.assertEqual(self.m.data.items, {})

    def test_errors_do_not_stop_other_ops(self):
        r = api.apply_ops(self.m, [
            {"op": "add", "list_id": "nope", "text": "x"},
            {"op": "bogus"},
            {"op": "add"},
            {"op": "add", "list_id": self.lid, "text": "Milch"},
        ])
        self.assertEqual([x["ok"] for x in r], [False, False, False, True])

    def test_offline_client_id_is_kept(self):
        r = api.apply_ops(self.m, [{"op": "add", "list_id": self.lid, "text": "Milch", "id": "client-1"}])
        self.assertEqual(r[0]["item_id"], "client-1")

    def test_snapshot_is_json_and_structured(self):
        api.apply_ops(self.m, [{"op": "add", "list_id": self.lid, "text": t} for t in ("Milch", "Banane")])
        snap = api.snapshot(self.m)
        json.dumps(snap)
        lst = snap["lists"][0]
        self.assertEqual(len(lst["view"]["groups"]), 2)
        self.assertEqual(len(snap["items"]), 2)
        self.assertTrue(snap["categories"] and snap["units"])

    def test_suggest(self):
        api.apply_ops(self.m, [{"op": "add", "list_id": self.lid, "text": "Milch"}])
        s = api.suggest(self.m, self.lid, "mi")
        self.assertEqual(s[0]["name"], "Milch")

    def test_manage(self):
        new = api.manage(self.m, "list_create", {"type": "packing", "name": "Urlaub"})["id"]
        api.manage(self.m, "list_update", {"list_id": new, "name": "Sommer", "cleanup_days": 0})
        self.assertEqual((self.m.data.lists[new].name, self.m.data.lists[new].cleanup_days), ("Sommer", 0))
        cat = api.manage(self.m, "category_add", {"type": "packing", "name": "Strand", "color": "#ffcc00"})["id"]
        api.manage(self.m, "category_update", {"category_id": cat, "name": "Am Strand"})
        api.manage(self.m, "category_delete", {"category_id": cat})
        self.assertNotIn(cat, self.m.data.categories)
        api.manage(self.m, "list_delete", {"list_id": new})
        with self.assertRaises(Exception):
            api.manage(self.m, "nope", {})


if __name__ == "__main__":
    unittest.main()

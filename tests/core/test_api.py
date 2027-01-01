import json
import unittest

from tests.core._helpers import *  # noqa: F401,F403
from core import api
from core.manager import Manager
from core.models import ClickListError, Data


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
        r = api.apply_ops(self.m, [{"op": "add", "list_id": self.lid, "text": "Milch", "id": "ab" * 16}])
        self.assertEqual(r[0]["item_id"], "ab" * 16)

    def test_client_id_must_be_hex(self):
        for bad in ('"><img src=x onerror=alert(1)>', "client-1", "AB" * 16, "ab" * 15, 123):
            r = api.apply_ops(self.m, [{"op": "add", "list_id": self.lid, "text": "Milch", "id": bad}])
            self.assertFalse(r[0]["ok"], bad)
        self.assertEqual(len(self.m.data.items), 0)

    def test_colors_must_be_hex(self):
        cid = next(iter(self.m.data.categories))
        for bad in ('red;background:url(x)', '"><svg onload=1>', "#12345", "#GGGGGG"):
            with self.assertRaises(ClickListError):
                self.m.update_category(cid, color=bad)
            with self.assertRaises(ClickListError):
                self.m.add_category("shopping", "X", bad)
            with self.assertRaises(ClickListError):
                self.m.update_list(self.lid, color=bad)
        self.m.update_category(cid, color="#12aBcD")
        self.assertEqual(self.m.data.categories[cid].color, "#12aBcD")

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


class ListColorAndSettingsTest(unittest.TestCase):
    def setUp(self):
        self.m = Manager(Data(), lambda: None, lambda *_: None, "de", lambda: T0)
        self.m.ensure_initial()

    def test_new_lists_get_distinct_colors(self):
        for n in ("A", "B", "C"):
            api.manage(self.m, "list_create", {"type": "packing", "name": n})
        colors = [l.color for l in self.m.data.lists.values()]
        self.assertTrue(all(colors))
        self.assertEqual(len(colors), len(set(colors)))

    def test_old_lists_without_color_get_one_on_start(self):
        lst = next(iter(self.m.data.lists.values()))
        lst.color = None
        api.manage(self.m, "list_create", {"type": "todo", "name": "X"})
        self.m.ensure_initial()
        self.assertTrue(lst.color)
        self.assertEqual(len({l.color for l in self.m.data.lists.values()}), 2)

    def test_reorder_lists(self):
        ids = [next(iter(self.m.data.lists))]
        for n in ("B", "C"):
            ids.append(api.manage(self.m, "list_create", {"type": "shopping", "name": n})["id"])
        names = lambda: [l["id"] for l in api.snapshot(self.m)["lists"]]
        self.assertEqual(names(), ids)
        api.manage(self.m, "list_reorder", {"list_ids": [ids[2], ids[0], ids[1]]})
        self.assertEqual(names(), [ids[2], ids[0], ids[1]])
        d = api.manage(self.m, "list_create", {"type": "todo", "name": "D"})["id"]
        self.assertEqual(names()[-1], d)

    def test_person_settings_roundtrip_and_backup(self):
        api.manage(self.m, "settings_update", {"person_ids": ["person.anna", "person.anna", "light.x", "person.ben"]})
        self.assertEqual(api.snapshot(self.m)["settings"]["person_ids"], ["person.anna", "person.ben"])
        lid = next(iter(self.m.data.lists))
        api.manage(self.m, "list_update", {"list_id": lid, "persons": ["person.anna"]})
        backup = json.loads(json.dumps(self.m.export_backup()))
        self.m.update_settings(person_ids=[])
        self.m.import_backup(backup)
        self.assertEqual(self.m.data.settings["person_ids"], ["person.anna", "person.ben"])
        self.assertEqual(self.m.data.lists[lid].persons, ["person.anna"])

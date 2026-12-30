import json
import unittest

from tests.core._helpers import *  # noqa: F401,F403
from core import api, ops
from core.manager import Manager
from core.models import ClickListError, Data


def setup():
    m = Manager(Data(), lambda: None, lambda *_: None, "de", lambda: T0)
    m.ensure_initial()
    pack = m.create_list("packing", "Urlaub")
    return m, pack


class PackingListTest(unittest.TestCase):
    def test_defaults_and_no_cleanup(self):
        m, pack = setup()
        self.assertEqual(pack.cleanup_days, 0)
        self.assertEqual(
            sorted(c.default_key for c in m.data.categories.values() if c.type == "packing"),
            ["clothing", "documents", "electronics", "hygiene", "other"],
        )

    def test_quantities_are_not_parsed_in_packing(self):
        m, pack = setup()
        item = m.add_item(pack.id, "3 T-Shirts").item
        self.assertEqual((item.name, item.qty, item.unit_id), ("3 T-Shirts", 1.0, "pcs"))
        hint = m.add_item(pack.id, "Zahnbürste", hint_qty=5, hint_unit="kg").item
        self.assertEqual((hint.qty, hint.unit_id), (1.0, "pcs"))

    def test_categories_are_guessed_from_packing_keywords(self):
        m, pack = setup()
        key = lambda text: next(c.default_key for c in m.data.categories.values()
                                if c.id == m.add_item(pack.id, text).item.category_id)
        self.assertEqual(key("Reisepass"), "documents")
        self.assertEqual(key("Zahnbürste"), "hygiene")
        self.assertEqual(key("Ladekabel"), "electronics")
        self.assertEqual(key("Badehose"), "clothing")
        self.assertEqual(key("Regenschirm"), "other")

    def test_duplicate_is_not_added_twice(self):
        m, pack = setup()
        first = m.add_item(pack.id, "Sonnenbrille").item
        again = m.add_item(pack.id, "sonnenbrille")
        self.assertTrue(again.exists)
        self.assertEqual((again.item.id, len(m.items(pack.id))), (first.id, 1))

    def test_shopping_and_packing_products_stay_separate(self):
        m, pack = setup()
        shop = next(l for l in m.data.lists.values() if l.type == "shopping")
        m.add_item(shop.id, "Zahnpasta")
        self.assertTrue(m.add_item(pack.id, "Zahnpasta").new_product)


class PersonsTest(unittest.TestCase):
    def test_person_must_exist_and_same_item_per_person_allowed(self):
        m, pack = setup()
        with self.assertRaises(ClickListError):
            m.add_item(pack.id, "Schlafsack", person="Markus")
        m.update_list(pack.id, persons=["Markus", "Kinder"])
        a = m.add_item(pack.id, "Schlafsack", person="Markus").item
        b = m.add_item(pack.id, "Schlafsack", person="Kinder").item
        self.assertNotEqual(a.id, b.id)
        self.assertTrue(m.add_item(pack.id, "Schlafsack", person="Kinder").exists)

    def test_removing_a_person_clears_it_on_items(self):
        m, pack = setup()
        m.update_list(pack.id, persons=["Markus", "Kinder", "Markus", " "])
        self.assertEqual(m.get_list(pack.id).persons, ["Markus", "Kinder"])
        item = m.add_item(pack.id, "Mütze", person="Kinder").item
        m.update_list(pack.id, persons=["Markus"])
        self.assertIsNone(item.person)

    def test_update_item_person(self):
        m, pack = setup()
        m.update_list(pack.id, persons=["Markus"])
        item = m.add_item(pack.id, "Hut").item
        m.update_item(item.id, person="Markus")
        self.assertEqual(item.person, "Markus")
        m.update_item(item.id, person="")
        self.assertIsNone(item.person)


class ResetAndTemplateTest(unittest.TestCase):
    def test_reset_unchecks_everything_and_keeps_items(self):
        m, pack = setup()
        ids = [m.add_item(pack.id, t).item.id for t in ("Pass", "Hose", "Handy")]
        for i in ids[:2]:
            m.check_item(i)
        self.assertEqual(m.reset_list(pack.id), 2)
        self.assertTrue(all(not i.checked for i in m.items(pack.id)))
        self.assertEqual(len(m.items(pack.id)), 3)

    def test_save_template_and_create_list_from_it(self):
        m, pack = setup()
        m.update_list(pack.id, persons=["Markus", "Kinder"])
        for text, person in (("Reisepass", "Markus"), ("Badehose", "Kinder"), ("Sonnencreme", None)):
            m.add_item(pack.id, text, person=person)
        m.check_item(m.items(pack.id)[0].id)
        tpl = m.save_template(pack.id, "Strandurlaub")
        self.assertEqual((tpl.type, len(tpl.items), tpl.persons), ("packing", 3, ["Markus", "Kinder"]))
        new = m.create_list("packing", "Mallorca", template_id=tpl.id)
        items = m.items(new.id)
        self.assertEqual(sorted(i.name for i in items), ["Badehose", "Reisepass", "Sonnencreme"])
        self.assertTrue(all(not i.checked for i in items))
        self.assertEqual({i.name: i.person for i in items}["Badehose"], "Kinder")
        self.assertEqual(new.persons, ["Markus", "Kinder"])
        self.assertEqual(new.cleanup_days, 0)
        # Quelle bleibt unverändert, Vorlage unabhängig von späteren Änderungen
        m.delete_items([i.id for i in m.items(pack.id)])
        self.assertEqual(len(m.data.templates[tpl.id].items), 3)

    def test_template_validation_and_management(self):
        m, pack = setup()
        shop = next(l for l in m.data.lists.values() if l.type == "shopping")
        with self.assertRaises(ClickListError):
            m.save_template(shop.id, "Einkauf")
        with self.assertRaises(ClickListError):
            m.save_template(pack.id, " ")
        tpl = m.save_template(pack.id, "Leer")
        m.rename_template(tpl.id, "Wochenende")
        self.assertEqual(m.data.templates[tpl.id].name, "Wochenende")
        with self.assertRaises(ClickListError):
            m.create_list("todo", "Falsch", template_id=tpl.id)
        self.assertEqual(sum(1 for l in m.data.lists.values() if l.type == "todo"), 0)
        m.delete_template(tpl.id)
        with self.assertRaises(ClickListError):
            m.create_list("packing", "X", template_id=tpl.id)

    def test_deleted_category_in_template_falls_back_to_product_category(self):
        m, pack = setup()
        item = m.add_item(pack.id, "Reisepass").item
        tpl = m.save_template(pack.id, "T")
        m.delete_category(item.category_id)
        new = m.create_list("packing", "Neu", template_id=tpl.id)
        self.assertIn(m.items(new.id)[0].category_id, m.data.categories)


class ApiAndBackupTest(unittest.TestCase):
    def test_api_roundtrip_with_templates_and_backup(self):
        m, pack = setup()
        api.manage(m, "list_update", {"list_id": pack.id, "persons": ["Markus"]})
        r = api.apply_ops(m, [{"op": "add", "list_id": pack.id, "text": "Pass", "person": "Markus"}])
        self.assertTrue(r[0]["ok"] and not r[0]["exists"])
        r2 = api.apply_ops(m, [{"op": "add", "list_id": pack.id, "text": "Pass", "person": "Markus"}])
        self.assertTrue(r2[0]["exists"])
        tid = api.manage(m, "template_save", {"list_id": pack.id, "name": "Tpl"})["id"]
        new = api.manage(m, "list_create", {"type": "packing", "name": "Aus Vorlage", "template_id": tid})["id"]
        api.apply_ops(m, [{"op": "check", "item_id": m.items(new)[0].id}])
        self.assertEqual(api.apply_ops(m, [{"op": "reset_list", "list_id": new}])[0]["reset"], 1)
        snap = api.snapshot(m)
        json.dumps(snap)
        self.assertEqual([t["name"] for t in snap["templates"]], ["Tpl"])
        other = Manager(Data(), lambda: None, lambda *_: None, "de", lambda: T0)
        other.import_backup(json.loads(json.dumps(m.export_backup())))
        self.assertEqual(other.data.to_dict(), m.data.to_dict())
        api.manage(m, "template_delete", {"template_id": tid})
        self.assertEqual(api.snapshot(m)["templates"], [])

    def test_old_backup_without_new_fields_still_imports(self):
        m, _ = setup()
        raw = json.loads(json.dumps(m.export_backup()))
        raw.pop("templates")
        for l in raw["lists"]:
            l.pop("persons", None)
        for i in raw["items"]:
            i.pop("person", None)
        fresh = Manager(Data(), lambda: None, lambda *_: None, "de", lambda: T0)
        fresh.import_backup(raw)
        self.assertEqual(len(fresh.data.lists), 2)


if __name__ == "__main__":
    unittest.main()

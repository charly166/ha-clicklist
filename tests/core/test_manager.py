import unittest

from tests.core._helpers import *  # noqa: F401,F403
from core.format import format_summary
from core.manager import Manager
from core.models import Data
from core.parser import parse_entry


class ManagerTest(unittest.TestCase):
    def setUp(self):
        self.saves = 0
        self.events = []
        self.m = Manager(Data(), self._save, lambda l, c: self.events.append((l, c)), "de", lambda: T0)
        self.m.ensure_initial()

    def _save(self):
        self.saves += 1

    def test_initial_list_created_once(self):
        self.assertEqual([l.name for l in self.m.data.lists.values()], ["Einkaufsliste"])
        self.m.ensure_initial()
        self.assertEqual(len(self.m.data.lists), 1)

    def test_english_initial(self):
        m = Manager(Data(), lambda: None, lambda *_: None, "en", lambda: T0)
        m.ensure_initial()
        self.assertEqual([l.name for l in m.data.lists.values()], ["Shopping list"])
        self.assertIn("Fruit & Vegetables", [c.name for c in m.data.categories.values()])

    def test_mutations_save_and_notify(self):
        lst = next(iter(self.m.data.lists.values()))
        self.saves, self.events = 0, []
        r = self.m.add_item(lst.id, "3 Bananen", user="u1")
        self.assertEqual((self.saves, self.events), (1, [(lst.id, False)]))
        self.m.check_item(r.item.id)
        self.m.delete_items([r.item.id])
        self.assertEqual(self.m.items(lst.id), [])
        self.events.clear()
        new = self.m.create_list("packing", "Urlaub")
        self.assertEqual(self.events, [(new.id, True)])
        self.m.delete_list(new.id)
        self.assertEqual(self.events[-1], (None, True))

    def test_delete_items_ignores_unknown(self):
        self.m.delete_items(["nope"])


class FormatTest(unittest.TestCase):
    def test_summary(self):
        self.assertEqual(format_summary("Milch", 1, "pcs"), "Milch")
        self.assertEqual(format_summary("Bananen", 3, "pcs"), "Bananen (3 Stk.)")
        self.assertEqual(format_summary("Hack", 500, "g"), "Hack (500 g)")
        self.assertEqual(format_summary("Mehl", 1.5, "kg"), "Mehl (1,5 kg)")
        self.assertEqual(format_summary("Milk", 2, "l", "en"), "Milk (2 l)")

    def test_summary_roundtrips_through_parser(self):
        for name, qty, unit in (("Bananen", 3, "pcs"), ("Hack", 500, "g"), ("Mehl", 1.5, "kg")):
            p = parse_entry(format_summary(name, qty, unit))
            self.assertEqual((p.name, p.qty, p.unit_id), (name, qty, unit))


if __name__ == "__main__":
    unittest.main()

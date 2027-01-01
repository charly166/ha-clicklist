import unittest

from tests.core._helpers import *  # noqa: F401,F403
from core import learning, ops
from core.models import ClickListError
from core.sorting import group_items


class AddAndLearnTest(unittest.TestCase):
    def setUp(self):
        self.data, self.lst = make()

    def add(self, text, **kw):
        return ops.add_item(self.data, self.lst.id, text, T0, **kw)

    def test_guess_category_and_unit(self):
        banana = self.add("3 Bananen").item
        self.assertEqual(banana.category_id, cat(self.data, "shopping", "produce").id)
        self.assertEqual((banana.qty, banana.unit_id), (3, "pcs"))
        hack = self.add("500g Hackfleisch").item
        self.assertEqual(hack.category_id, cat(self.data, "shopping", "meat_fish").id)
        self.assertEqual((hack.qty, hack.unit_id), (500, "g"))

    def test_unknown_goes_to_other(self):
        self.assertEqual(self.add("Xylophon").item.category_id, cat(self.data, "shopping", "other").id)

    def test_unit_guess_for_known_weight_product(self):
        self.assertEqual(self.add("Hack").item.unit_id, "g")

    def test_memory_remembers_correction(self):
        item = self.add("Xylophon").item
        snacks = cat(self.data, "shopping", "snacks")
        ops.update_item(self.data, item.id, T0, category_id=snacks.id)
        ops.delete_item(self.data, item.id)
        self.assertEqual(self.add("xylophon").item.category_id, snacks.id)

    def test_correction_only_this_time(self):
        item = self.add("Xylophon").item
        other = cat(self.data, "shopping", "other").id
        ops.update_item(self.data, item.id, T0, category_id=cat(self.data, "shopping", "snacks").id, learn=False)
        ops.delete_item(self.data, item.id)
        self.assertEqual(self.add("Xylophon").item.category_id, other)

    def test_plural_matches_product(self):
        self.add("Banane")
        self.assertEqual(len([p for p in self.data.products.values()]), 1)
        self.add("Bananen")
        self.assertEqual(len(self.data.products), 1)

    def test_merge_quantity(self):
        self.add("2 Bananen")
        r = self.add("3 Bananen")
        self.assertTrue(r.merged)
        self.assertEqual(r.item.qty, 5)
        self.assertEqual(len(self.data.items), 1)

    def test_different_unit_makes_second_line(self):
        self.add("500 g Hack")
        self.add("1 kg Hack")
        self.assertEqual(len(self.data.items), 2)

    def test_stepper_hint_applies_without_quantity_in_text(self):
        r = self.add("Hack", hint_qty=750, hint_unit="g").item
        self.assertEqual((r.qty, r.unit_id), (750, "g"))
        product = next(p for p in self.data.products.values() if p.name == "Hack")
        self.assertEqual((product.default_qty, product.unit_id), (750, "g"))

    def test_text_quantity_beats_stepper_hint(self):
        r = self.add("3 Bananen", hint_qty=9, hint_unit="kg").item
        self.assertEqual((r.qty, r.unit_id), (3, "pcs"))

    def test_hint_with_unknown_unit_rejected(self):
        with self.assertRaises(ClickListError):
            self.add("Milch", hint_qty=2, hint_unit="fass")

    def test_weight_product_without_quantity_starts_sensible(self):
        r = self.add("Mehl").item
        self.assertEqual((r.qty, r.unit_id), (500, "g"))

    def test_resending_same_client_id_is_idempotent(self):
        first = self.add("2 Bananen", item_id="c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1")
        again = self.add("2 Bananen", item_id="c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1")
        self.assertEqual(first.item.id, again.item.id)
        self.assertEqual((len(self.data.items), again.item.qty, again.merged), (1, 2, False))

    def test_checked_item_is_reopened(self):
        item = self.add("2 Bananen").item
        ops.check_item(self.data, item.id, T0)
        r = self.add("4 Bananen")
        self.assertTrue(r.reopened)
        self.assertEqual((r.item.checked, r.item.qty), (False, 4))

    def test_default_qty_learned_on_check(self):
        item = self.add("6 Eier").item
        ops.check_item(self.data, item.id, T0, user="markus")
        self.assertEqual(self.add("Eier").item.qty, 6)
        self.assertEqual(self.data.products[item.product_id].use_count, 1)

    def test_invalid_input(self):
        for bad in ("", "  "):
            with self.assertRaises(ClickListError):
                self.add(bad)
        with self.assertRaises(ClickListError):
            self.add("Milch", qty=0)

    def test_category_from_other_type_rejected(self):
        packing = ops.create_list(self.data, "packing", "Urlaub", T0)
        wrong = cat(self.data, "packing", "clothing").id
        with self.assertRaises(ClickListError):
            self.add("Milch", category_id=wrong)
        self.assertTrue(packing)


class TypeSeparationTest(unittest.TestCase):
    def test_products_are_per_type(self):
        data, shop = make()
        pack = ops.create_list(data, "packing", "Urlaub", T0)
        ops.add_item(data, shop.id, "Bananen", T0)
        r = ops.add_item(data, pack.id, "Bananen", T0)
        self.assertTrue(r.new_product)
        self.assertEqual(r.item.category_id, cat(data, "packing", "other").id)
        self.assertEqual({p.type for p in data.products.values()}, {"shopping", "packing"})


class CleanupTest(unittest.TestCase):
    def test_cleanup_respects_days_and_zero(self):
        data, lst = make()
        a = ops.add_item(data, lst.id, "Milch", T0).item
        ops.check_item(data, a.id, T0)
        self.assertEqual(ops.cleanup(data, later(days=6)), 0)
        self.assertEqual(ops.cleanup(data, later(days=8)), 1)
        b = ops.add_item(data, lst.id, "Butter", T0).item
        ops.check_item(data, b.id, T0)
        lst.cleanup_days = 0
        self.assertEqual(ops.cleanup(data, later(days=100)), 0)
        self.assertTrue(data.products)  # Gedächtnis bleibt

    def test_clear_checked(self):
        data, lst = make()
        a = ops.add_item(data, lst.id, "Milch", T0).item
        ops.add_item(data, lst.id, "Butter", T0)
        ops.check_item(data, a.id, T0)
        self.assertEqual(ops.clear_checked(data, lst.id), 1)
        self.assertEqual(len(data.items), 1)


class CategoryTest(unittest.TestCase):
    def test_delete_default_moves_and_stays_deleted(self):
        data, lst = make()
        item = ops.add_item(data, lst.id, "Banane", T0).item
        produce = cat(data, "shopping", "produce")
        ops.delete_category(data, produce.id)
        self.assertEqual(item.category_id, cat(data, "shopping", "other").id)
        self.assertIn("produce", data.deleted_defaults["shopping"])
        from core.defaults import ensure_defaults, restore_defaults
        ensure_defaults(data, "shopping")
        self.assertIsNone(cat(data, "shopping", "produce"))
        self.assertEqual([c.default_key for c in restore_defaults(data, "shopping")], ["produce"])
        self.assertEqual(data.deleted_defaults["shopping"], [])

    def test_edit_and_move_to(self):
        data, lst = make()
        mine = ops.add_category(data, "shopping", "Bio", "#00ff00")
        ops.update_category(data, mine.id, name="Bio-Laden", color="#00aa00")
        self.assertEqual((mine.name, mine.color), ("Bio-Laden", "#00aa00"))
        item = ops.add_item(data, lst.id, "Xylophon", T0, category_id=mine.id).item
        ops.delete_category(data, mine.id, move_to=cat(data, "shopping", "snacks").id)
        self.assertEqual(item.category_id, cat(data, "shopping", "snacks").id)

    def test_last_category_protected(self):
        data = Data()
        from core.defaults import ensure_defaults
        ensure_defaults(data, "todo")
        for c in list(data.categories.values())[:-1]:
            ops.delete_category(data, c.id)
        with self.assertRaises(ClickListError):
            ops.delete_category(data, next(iter(data.categories)))


class SortingTest(unittest.TestCase):
    def test_umlauts_sort_like_base_letter(self):
        data, lst = make()
        for t in ("Zwiebeln", "Äpfel", "Birnen", "Orangen", "Öl", "Zitronen", "Ananas"):
            ops.add_item(data, lst.id, t, T0, category_id=cat(data, "shopping", "produce").id)
        names = [i.name for i in group_items(data, lst.id)["groups"][0]["items"]]
        self.assertEqual(names, ["Ananas", "Äpfel", "Birnen", "Öl", "Orangen", "Zitronen", "Zwiebeln"])

    def test_grouped_by_category_order_and_done_separate(self):
        data, lst = make()
        for t in ("Milch", "Banane", "Brot", "Apfel"):
            ops.add_item(data, lst.id, t, T0)
        done = ops.add_item(data, lst.id, "Butter", T0).item
        ops.check_item(data, done.id, T0)
        g = group_items(data, lst.id)
        keys = [x["category"].default_key for x in g["groups"]]
        self.assertEqual(keys, ["produce", "bakery", "dairy"])
        self.assertEqual([i.name for i in g["groups"][0]["items"]], ["Apfel", "Banane"])
        self.assertEqual([i.name for i in g["done"]], ["Butter"])
        # eigener Laufweg: Milch zuerst
        lst.category_order = [cat(data, "shopping", "dairy").id]
        keys = [x["category"].default_key for x in group_items(data, lst.id)["groups"]]
        self.assertEqual(keys, ["dairy", "produce", "bakery"])


class SuggestTest(unittest.TestCase):
    def test_suggest_and_frequent(self):
        data, lst = make()
        for _ in range(2):
            it = ops.add_item(data, lst.id, "Milch", T0).item
            ops.check_item(data, it.id, T0)
            ops.clear_checked(data, lst.id)
        ops.add_item(data, lst.id, "Mehl", T0)
        self.assertEqual([p.name for p in learning.suggest(data, "shopping", "m")][:2], ["Milch", "Mehl"])
        self.assertEqual([p.name for p in learning.suggest(data, "shopping", "ch")], [])
        self.assertEqual([p.name for p in learning.frequent(data, "shopping", set())], ["Milch"])


class SerializationTest(unittest.TestCase):
    def test_roundtrip(self):
        data, lst = make()
        ops.add_item(data, lst.id, "3 Bananen", T0)
        from core.models import Data
        again = Data.from_dict(data.to_dict())
        self.assertEqual(again.to_dict(), data.to_dict())


if __name__ == "__main__":
    unittest.main()

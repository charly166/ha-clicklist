import json
import unittest

from tests.core._helpers import *  # noqa: F401,F403
from core import api
from core.manager import Manager
from core.models import ClickListError, Data


def setup():
    m = Manager(Data(), lambda: None, lambda *_: None, "de", lambda: T0)
    m.ensure_initial()
    return m, m.create_list("todo", "Haushalt")


class TodoListTest(unittest.TestCase):
    def test_defaults_no_cleanup_no_quantities(self):
        m, todo = setup()
        self.assertEqual(todo.cleanup_days, 0)
        item = m.add_item(todo.id, "2 Fenster putzen").item
        self.assertEqual((item.name, item.qty, item.unit_id), ("2 Fenster putzen", 1.0, "pcs"))
        self.assertEqual((item.due, item.priority), (None, "normal"))

    def test_due_and_priority_validation(self):
        m, todo = setup()
        a = m.add_item(todo.id, "Steuer", due="2027-01-15", priority="high").item
        self.assertEqual((a.due, a.priority), ("2027-01-15", "high"))
        b = m.add_item(todo.id, "Termin", due="2027-01-15T10:30:00").item
        self.assertEqual(b.due, "2027-01-15T10:30:00")
        for bad in ({"due": "morgen"}, {"due": "2027-13-40"}, {"priority": "urgent"}):
            with self.assertRaises(ClickListError):
                m.add_item(todo.id, "X", **bad)

    def test_due_and_priority_only_on_todo_lists(self):
        m, todo = setup()
        shop = next(l for l in m.data.lists.values() if l.type == "shopping")
        with self.assertRaises(ClickListError):
            m.add_item(shop.id, "Milch", due="2027-01-01")
        with self.assertRaises(ClickListError):
            m.add_item(shop.id, "Milch", priority="high")
        self.assertEqual(m.add_item(shop.id, "Milch", priority="normal").item.priority, "normal")

    def test_update_and_clear_due(self):
        m, todo = setup()
        item = m.add_item(todo.id, "Müll rausbringen").item
        m.update_item(item.id, due="2027-02-01", priority="low")
        self.assertEqual((item.due, item.priority), ("2027-02-01", "low"))
        m.update_item(item.id, due="")
        self.assertIsNone(item.due)

    def test_sorted_by_due_then_priority_then_name_within_category(self):
        m, todo = setup()
        for text, due, prio in (("Zeta", None, "normal"), ("Beta", "2027-03-01", "low"), ("Alpha", "2027-03-01", "high"),
                                ("Gamma", "2027-01-01", "normal"), ("Alef", None, "high")):
            m.add_item(todo.id, text, due=due, priority=prio)
        names = [i.name for g in m.grouped(todo.id)["groups"] for i in g["items"]]
        self.assertEqual(names, ["Gamma", "Alpha", "Beta", "Alef", "Zeta"])

    def test_duplicates_not_added_and_persons_work(self):
        m, todo = setup()
        m.update_list(todo.id, persons=["Anna"])
        m.add_item(todo.id, "Bad putzen", person="Anna")
        self.assertTrue(m.add_item(todo.id, "bad putzen", person="Anna").exists)

    def test_template_keeps_priority(self):
        m, todo = setup()
        m.add_item(todo.id, "Heizung warten", priority="high", due="2027-05-01")
        tpl = m.save_template(todo.id, "Jährlich")
        new = m.create_list("todo", "2028", template_id=tpl.id)
        item = m.items(new.id)[0]
        self.assertEqual((item.priority, item.due), ("high", None))

    def test_api_roundtrip_and_old_data(self):
        m, todo = setup()
        r = api.apply_ops(m, [{"op": "add", "list_id": todo.id, "text": "Rechnung", "due": "2027-04-01", "priority": "high"}])
        self.assertTrue(r[0]["ok"])
        iid = r[0]["item_id"]
        api.apply_ops(m, [{"op": "update", "item_id": iid, "due": "", "priority": "low"}])
        item = m.data.items[iid]
        self.assertEqual((item.due, item.priority), (None, "low"))
        bad = api.apply_ops(m, [{"op": "add", "list_id": todo.id, "text": "Y", "due": "gestern"}])
        self.assertFalse(bad[0]["ok"])
        snap = json.loads(json.dumps(api.snapshot(m)))
        self.assertIn("due", snap["items"][0])
        raw = m.data.to_dict()
        for i in raw["items"]:
            i.pop("due", None)
            i.pop("priority", None)
        self.assertEqual(Data.from_dict(raw).items[iid].priority, "normal")


if __name__ == "__main__":
    unittest.main()

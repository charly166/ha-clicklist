import unittest

from tests.core._helpers import *  # noqa: F401,F403
from core.parser import parse_entry


class ParserTest(unittest.TestCase):
    def check(self, text, name, qty=None, unit=None):
        p = parse_entry(text)
        self.assertEqual((p.name, p.qty, p.unit_id), (name, qty, unit), text)

    def test_plain(self):
        self.check("Milch", "Milch")
        self.check("  Rote   Bete ", "Rote Bete")
        self.check("", "")

    def test_leading_quantity(self):
        self.check("3 Bananen", "Bananen", 3)
        self.check("500g Hack", "Hack", 500, "g")
        self.check("1,5 kg Mehl", "Mehl", 1.5, "kg")
        self.check("2x Milch", "Milch", 2, "pcs")
        self.check("3 x Milch", "Milch", 3, "pcs")
        self.check("2 l Milch", "Milch", 2, "l")
        self.check("3 Rote Bete", "Rote Bete", 3)

    def test_trailing_quantity(self):
        self.check("Milch 2", "Milch", 2)
        self.check("Milch 2 l", "Milch", 2, "l")
        self.check("Hack (500 g)", "Hack", 500, "g")

    def test_not_a_quantity(self):
        self.check("7up", "7up")
        self.check("Vitamin B12", "Vitamin B12")
        self.check("Pizza 4 Käse", "Pizza 4 Käse")
        self.check("3 l", "3 l")


if __name__ == "__main__":
    unittest.main()

"""Tests for the foods counted as in a shop."""

import tempfile
import unittest
from pathlib import Path

import check_catalogue
from catalogue_build import build_catalogue
from catalogue_fixture import INGREDIENT, OTHER, write_catalogue
from catalogue_reader import read_catalogue

BUNCH = {
    "ingredient": "test-leaf",
    "weight_g": "50",
    "one_fr": "bouquet",
    "many_fr": "bouquets",
    "one_en": "bunch",
    "many_en": "bunches",
    "source": "test-paper",
    "date": "2026-01-03",
    "measure": "one bunch",
}


def catalogue_of(**tables):
    """Write a catalogue with these tables and read it."""
    with tempfile.TemporaryDirectory() as folder:
        write_catalogue(folder, **tables)
        return read_catalogue(Path(folder))


def problems_of(*units, ingredient=INGREDIENT):
    """Return the problems of a catalogue with these shop units."""
    data = catalogue_of(ingredients=[ingredient], shop_units=units)
    return check_catalogue.check_catalogue(data, with_output=False)


class ShopUnitsTest(unittest.TestCase):
    def test_accepts_a_weight_with_its_names_and_source(self):
        self.assertEqual(problems_of(BUNCH), [])

    def test_refuses_what_is_missing_or_unknown(self):
        for column, value in (
            ("ingredient", "test-stem"),
            ("weight_g", "0"),
            ("weight_g", ""),
            ("many_fr", ""),
            ("source", "nowhere"),
            ("date", "yesterday"),
            ("measure", ""),
        ):
            with self.subTest(column=column, value=value):
                self.assertTrue(problems_of({**BUNCH, column: value}))

    def test_refuses_a_food_not_weighed_in_grams(self):
        piece = {**INGREDIENT, "unit": "piece", "piece_weight_g": "50"}
        found = problems_of(BUNCH, ingredient=piece)
        self.assertEqual(found, ["shop-units.csv:2: unit must be g"])

    def test_refuses_a_food_given_twice(self):
        found = problems_of(BUNCH, BUNCH)
        self.assertEqual(found, ["shop-units.csv:3: food given twice"])

    def test_gives_the_weight_and_names_only_where_known(self):
        data = catalogue_of(
            ingredients=[INGREDIENT, OTHER], shop_units=[BUNCH]
        )
        leaf, stem = build_catalogue(data)["ingredients"]
        self.assertEqual(leaf["shop"]["weightG"], 50)
        self.assertEqual(leaf["shop"]["names"]["fr"], ["bouquet", "bouquets"])
        self.assertEqual(leaf["shop"]["names"]["en"], ["bunch", "bunches"])
        self.assertIsNone(stem["shop"])


if __name__ == "__main__":
    unittest.main()

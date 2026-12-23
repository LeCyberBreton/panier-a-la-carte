"""Tests for the JSON built from the catalogue source files."""

import json
import tempfile
import unittest
from pathlib import Path

from catalogue_build import build_catalogue, catalogue_text
from catalogue_fixture import (
    FAT,
    INGREDIENT,
    OTHER,
    SUBSTITUTION,
    limit,
    write_catalogue,
)
from catalogue_reader import read_catalogue
from catalogue_rules import SUBGROUPS


def built(**tables):
    """Write a catalogue with these tables and return it built."""
    with tempfile.TemporaryDirectory() as folder:
        write_catalogue(folder, **tables)
        return build_catalogue(read_catalogue(Path(folder)))


def all_limits(source="test-paper"):
    """Return one limit row for each of the six sub-groups."""
    return [limit(group, "12", source) for group in SUBGROUPS]


class BuildTest(unittest.TestCase):
    def test_describes_an_ingredient_without_any_value(self):
        catalogue = built()
        self.assertEqual(catalogue["version"], "1.2.3")
        leaf = catalogue["ingredients"][0]
        self.assertEqual(
            leaf["names"], {"fr": "feuille d'essai", "en": "test leaf"}
        )
        self.assertEqual(leaf["allergens"], [])
        self.assertEqual(leaf["state"], "raw")
        self.assertIsNone(leaf["saturatedFat"])
        self.assertEqual(leaf["thresholds"], {})
        self.assertEqual(leaf["confidence"], "unevaluated")

    def test_an_unknown_amount_is_not_a_zero(self):
        # FOY-30: an unknown saturated fat must stay unknown, not become 0.
        self.assertIsNone(built()["ingredients"][0]["saturatedFat"])
        fat = built(fat=[{**FAT, "g_per_100g": "0"}])["ingredients"][0]
        self.assertEqual(fat["saturatedFat"]["gPer100g"], 0)

    def test_allergens_distinguish_none_from_not_filled_in(self):
        for cell, expected in (
            ("none", []),
            ("unknown", None),
            ("milk|eggs", ["milk", "eggs"]),
        ):
            row = {**INGREDIENT, "allergens": cell}
            self.assertEqual(
                built(ingredients=[row])["ingredients"][0]["allergens"],
                expected,
            )

    def test_confidence_follows_the_six_sub_groups_and_their_sources(self):
        some = built(fodmap=all_limits()[:5])["ingredients"][0]
        self.assertEqual(some["confidence"], "unevaluated")
        sourced = built(fodmap=all_limits())["ingredients"][0]
        self.assertEqual(sourced["confidence"], "sourced")
        rows = all_limits()
        rows[0] = limit("fructose", "12", "test-guess")
        guessed = built(fodmap=rows)["ingredients"][0]
        self.assertEqual(guessed["confidence"], "estimated")

    def test_keeps_source_date_and_the_free_marker_of_a_limit(self):
        rows = [limit("lactose", "none"), limit("gos", "7.5")]
        found = built(fodmap=rows)["ingredients"][0]["thresholds"]
        self.assertEqual(found["lactose"]["free"], True)
        self.assertEqual(found["gos"]["limitG"], 7.5)
        self.assertEqual(found["gos"]["source"], "test-paper")
        self.assertEqual(found["gos"]["date"], "2026-01-03")
        self.assertEqual(list(found), ["lactose", "gos"])

    def test_builds_the_substitutions_in_a_stable_order(self):
        later = {**SUBSTITUTION, "from": "test-stem", "to": "test-leaf"}
        found = built(
            ingredients=[INGREDIENT, OTHER],
            substitutions=[later, SUBSTITUTION],
        )["substitutions"]
        self.assertEqual(
            found[0],
            {
                "from": "test-leaf",
                "to": "test-stem",
                "ratio": 0.5,
                "role": "aromatic",
                "note": {"fr": "Ciselée", "en": "Chopped"},
            },
        )
        self.assertEqual(found[1]["from"], "test-stem")

    def test_a_substitution_without_a_note_has_none(self):
        row = {**SUBSTITUTION, "note_fr": "", "note_en": ""}
        found = built(ingredients=[INGREDIENT, OTHER], substitutions=[row])
        self.assertIsNone(found["substitutions"][0]["note"])
        self.assertEqual(built()["substitutions"], [])

    def test_the_text_is_stable_json_ending_with_a_newline(self):
        with tempfile.TemporaryDirectory() as folder:
            write_catalogue(folder, fodmap=all_limits(), fat=[FAT])
            data = read_catalogue(Path(folder))
            first, second = catalogue_text(data), catalogue_text(data)
        self.assertEqual(first, second)
        self.assertTrue(first.endswith("}\n"))
        self.assertEqual(
            json.loads(first)["ingredients"][0]["id"], "test-leaf"
        )


if __name__ == "__main__":
    unittest.main()

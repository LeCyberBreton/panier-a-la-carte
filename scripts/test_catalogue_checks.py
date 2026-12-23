"""Tests for the checks of the catalogue source files."""

import tempfile
import unittest
from pathlib import Path
from unittest import mock

import check_catalogue
from catalogue_fixture import (
    FAT,
    GUESS,
    INGREDIENT,
    OTHER,
    SOURCE,
    SUBSTITUTION,
    limit,
    write_catalogue,
)
from catalogue_reader import read_catalogue
from catalogue_rules import FILES


def problems_of(**tables):
    """Write a catalogue with these tables and return its problems."""
    with tempfile.TemporaryDirectory() as folder:
        write_catalogue(folder, **tables)
        data = read_catalogue(Path(folder))
        return check_catalogue.check_catalogue(data, with_output=False)


class IngredientChecksTest(unittest.TestCase):
    def test_accepts_a_valid_catalogue(self):
        self.assertEqual(problems_of(fodmap=[limit("gos")], fat=[FAT]), [])

    def test_refuses_a_duplicate_or_malformed_identifier(self):
        found = problems_of(ingredients=[INGREDIENT, INGREDIENT])
        self.assertEqual(found, ["ingredients.csv:3: duplicate id"])
        bad = {**INGREDIENT, "id": "Test Leaf"}
        self.assertIn("kebab-case", problems_of(ingredients=[bad])[0])

    def test_refuses_to_reuse_a_retired_identifier(self):
        found = problems_of(retired="# note\ntest-leaf\n")
        self.assertEqual(len(found), 1)
        self.assertIn("retired", found[0])

    def test_refuses_an_unknown_aisle_unit_or_diet(self):
        for column, value in (
            ("aisle", "garage"),
            ("unit", "cup"),
            ("diets", "pork|moon"),
        ):
            with self.subTest(column=column):
                row = {**INGREDIENT, column: value}
                self.assertEqual(len(problems_of(ingredients=[row])), 1)

    def test_checks_the_allergens_cell(self):
        for cell in ("none", "unknown", "milk|eggs"):
            row = {**INGREDIENT, "allergens": cell}
            self.assertEqual(problems_of(ingredients=[row]), [], cell)
        for cell in ("", "dust", "milk|dust"):
            row = {**INGREDIENT, "allergens": cell}
            self.assertEqual(len(problems_of(ingredients=[row])), 1, cell)

    def test_refuses_an_empty_name_or_a_weight_that_is_not_positive(self):
        row = {**INGREDIENT, "name_en": "", "piece_weight_g": "0"}
        self.assertEqual(len(problems_of(ingredients=[row])), 2)


class ValueChecksTest(unittest.TestCase):
    def test_refuses_an_unknown_ingredient_source_or_subgroup(self):
        for bad in (
            {**limit("gos"), "ingredient": "ghost"},
            limit("gos", source="nowhere"),
            limit("sugar"),
        ):
            self.assertEqual(len(problems_of(fodmap=[bad])), 1, bad)

    def test_accepts_zero_and_no_limit_but_not_a_negative_one(self):
        self.assertEqual(problems_of(fodmap=[limit("gos", "0")]), [])
        self.assertEqual(problems_of(fodmap=[limit("gos", "none")]), [])
        for value in ("-1", "12,5", "much", ""):
            self.assertEqual(
                len(problems_of(fodmap=[limit("gos", value)])), 1, value
            )

    def test_refuses_a_value_given_twice_or_a_bad_date(self):
        twice = problems_of(fodmap=[limit("gos"), limit("gos", "5")])
        self.assertEqual(twice, ["fodmap.csv:3: value given twice"])
        late = {**limit("gos"), "date": "2026-13-01"}
        self.assertIn("date", problems_of(fodmap=[late])[0])

    def test_a_piece_or_a_liquid_needs_its_conversion(self):
        piece = {**INGREDIENT, "unit": "piece"}
        found = problems_of(ingredients=[piece], fodmap=[limit("gos")])
        self.assertIn("piece_weight_g", found[0])
        liquid = {**INGREDIENT, "unit": "ml", "density_g_per_ml": "1.03"}
        self.assertEqual(problems_of(ingredients=[liquid], fat=[FAT]), [])

    def test_saturated_fat_is_between_0_and_100(self):
        for value in ("-2", "101", "x"):
            row = {**FAT, "g_per_100g": value}
            self.assertEqual(len(problems_of(fat=[row])), 1, value)

    def test_source_needs_a_valid_kind_citation_and_date(self):
        for change in (
            {"kind": "rumour"},
            {"citation": ""},
            {"retrieved": "yesterday"},
        ):
            with self.subTest(change=change):
                self.assertEqual(
                    len(problems_of(sources=[{**SOURCE, **change}])), 1
                )
        self.assertEqual(problems_of(sources=[SOURCE, GUESS]), [])


class SubstitutionChecksTest(unittest.TestCase):
    def check(self, **change):
        """Return the problems of a substitution with these changes."""
        return problems_of(
            ingredients=[INGREDIENT, OTHER],
            substitutions=[{**SUBSTITUTION, **change}],
        )

    def test_accepts_a_valid_substitution_with_or_without_a_note(self):
        self.assertEqual(self.check(), [])
        self.assertEqual(self.check(note_fr="", note_en=""), [])

    def test_refuses_an_unknown_ingredient_or_a_replacement_by_itself(self):
        self.assertIn("unknown from", self.check(**{"from": "ghost"})[0])
        self.assertIn("unknown to", self.check(to="ghost")[0])
        self.assertIn("itself", self.check(to="test-leaf")[0])

    def test_refuses_a_ratio_that_is_not_positive_or_an_unknown_role(self):
        for ratio in ("0", "-1", "half", ""):
            self.assertEqual(len(self.check(ratio=ratio)), 1, ratio)
        self.assertIn("role", self.check(role="magic")[0])

    def test_a_note_comes_in_both_languages_or_not_at_all(self):
        self.assertIn("both languages", self.check(note_en="")[0])

    def test_refuses_a_pair_given_twice(self):
        found = problems_of(
            ingredients=[INGREDIENT, OTHER],
            substitutions=[SUBSTITUTION, SUBSTITUTION],
        )
        self.assertEqual(found, ["substitutions.csv:3: pair given twice"])


class FilesChecksTest(unittest.TestCase):
    def test_reports_a_missing_file_and_wrong_columns(self):
        with tempfile.TemporaryDirectory() as folder:
            write_catalogue(folder)
            (Path(folder) / FILES["fodmap"][0]).unlink()
            (Path(folder) / FILES["sources"][0]).write_text("id\n")
            data = read_catalogue(Path(folder))
            found = check_catalogue.check_catalogue(data, with_output=False)
        self.assertEqual(len(found), 2)

    def test_the_real_catalogue_is_valid_and_its_json_current(self):
        data = read_catalogue()
        self.assertEqual(check_catalogue.check_catalogue(data), [])

    def test_a_stale_or_missing_json_is_reported(self):
        with tempfile.TemporaryDirectory() as folder:
            write_catalogue(folder)
            data = read_catalogue(Path(folder))
            target = Path(folder) / "catalogue.json"
            with mock.patch.object(check_catalogue, "OUTPUT", target):
                self.assertIn("missing", check_catalogue.check_output(data)[0])
                target.write_text("{}\n")
                self.assertIn(
                    "out of date", check_catalogue.check_output(data)[0]
                )


if __name__ == "__main__":
    unittest.main()

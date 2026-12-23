"""Tests for the limits computed from contents and cutoffs (3.12)."""

import tempfile
import unittest
from pathlib import Path

import check_catalogue
from catalogue_build import build_catalogue
from catalogue_fixture import (
    CUTOFF,
    GUESS,
    INGREDIENT,
    SOURCE,
    content,
    limit,
    write_catalogue,
)
from catalogue_limits import limit_g
from catalogue_reader import read_catalogue

TABLE = {**SOURCE, "id": "test-table", "kind": "table", "citation": "A table."}
SOURCES = (SOURCE, GUESS, TABLE)


def written(check, **tables):
    """Write a catalogue and return what `check` makes of it."""
    tables.setdefault("sources", SOURCES)
    with tempfile.TemporaryDirectory() as folder:
        write_catalogue(folder, **tables)
        return check(read_catalogue(Path(folder)))


def built(**tables):
    """Return the catalogue built from these tables."""
    return written(build_catalogue, **tables)


def problems_of(**tables):
    """Return the problems of a catalogue made of these tables."""
    return written(
        lambda data: check_catalogue.check_catalogue(data, with_output=False),
        **tables,
    )


def leaf(catalogue):
    """Return the test ingredient of a built catalogue."""
    return catalogue["ingredients"][0]


class LimitTest(unittest.TestCase):
    def test_divides_the_cutoff_and_rounds_down(self):
        self.assertEqual(limit_g("0.20", "1.97"), 10.1)
        self.assertEqual(limit_g("0.30", "0.32"), 93.7)
        self.assertEqual(limit_g("0.20", "0.01"), 2000)
        self.assertIsNone(limit_g("0.20", "0"))

    def test_computes_an_estimated_limit_and_explains_it(self):
        catalogue = built(contents=[content("2")], cutoffs=[CUTOFF])
        threshold = leaf(catalogue)["thresholds"]["fructans"]
        self.assertEqual(threshold["limitG"], 10)
        self.assertEqual(threshold["confidence"], "estimated")
        self.assertEqual(threshold["date"], "2026-01-04")
        source = next(
            s for s in catalogue["sources"] if s["id"] == threshold["source"]
        )
        self.assertEqual(source["kind"], "estimate")
        self.assertIn("oligosaccharides (0.20 g", source["citation"])
        self.assertIn("2 g per 100 g (An invented paper)", source["citation"])
        self.assertIn("only fructans are counted", source["citation"])

    def test_a_zero_content_means_the_sub_group_is_absent(self):
        catalogue = built(contents=[content("0")], cutoffs=[CUTOFF])
        self.assertTrue(leaf(catalogue)["thresholds"]["fructans"]["free"])

    def test_keeps_the_highest_content_and_names_the_others(self):
        contents = [
            content("0.24", "unspecified"),
            content("2.6", "raw", "test-table"),
        ]
        catalogue = built(contents=contents, cutoffs=[CUTOFF])
        threshold = leaf(catalogue)["thresholds"]["fructans"]
        self.assertEqual(threshold["limitG"], 7.6)
        citation = next(
            s["citation"]
            for s in catalogue["sources"]
            if s["id"] == threshold["source"]
        )
        self.assertIn("highest content found, 2.6 g", citation)
        self.assertIn("Also found: 0.24 g", citation)

    def test_uses_the_cutoff_of_the_category_before_any(self):
        grains = {**INGREDIENT, "category": "grains"}
        cutoffs = [
            CUTOFF,
            {**CUTOFF, "category": "grains", "cutoff_g": "0.30"},
        ]
        catalogue = built(
            ingredients=[grains], contents=[content("1")], cutoffs=cutoffs
        )
        self.assertEqual(
            leaf(catalogue)["thresholds"]["fructans"]["limitG"], 30
        )

    def test_without_a_cutoff_the_limit_stays_unknown(self):
        self.assertEqual(leaf(built(contents=[content()]))["thresholds"], {})


class ContentChecksTest(unittest.TestCase):
    def test_accepts_contents_with_their_cutoff(self):
        self.assertEqual(
            problems_of(contents=[content()], cutoffs=[CUTOFF]), []
        )

    def test_refuses_a_content_of_another_state(self):
        found = problems_of(
            contents=[content("1", "cooked")], cutoffs=[CUTOFF]
        )
        self.assertEqual(found, ["content.csv:2: state differs: never used"])

    def test_refuses_a_content_without_cutoff_or_from_an_estimate(self):
        self.assertEqual(
            problems_of(contents=[content()]),
            ["content.csv:2: no cutoff for this food"],
        )
        found = problems_of(
            contents=[content("1", source="test-guess")], cutoffs=[CUTOFF]
        )
        self.assertEqual(found, ["content.csv:2: an estimate is no content"])

    def test_refuses_a_content_that_doubles_a_given_limit(self):
        found = problems_of(
            fodmap=[limit("fructans")], contents=[content()], cutoffs=[CUTOFF]
        )
        self.assertEqual(found, ["content.csv:2: a limit is also given"])

    def test_refuses_a_bad_cutoff_or_ingredient_description(self):
        bad = {**CUTOFF, "category": "fish", "cutoff_g": "0"}
        self.assertEqual(
            problems_of(cutoffs=[bad]),
            [
                "cutoffs.csv:2: category 'fish'",
                "cutoffs.csv:2: cutoff_g must be > 0",
            ],
        )
        odd = {**INGREDIENT, "state": "frozen", "ciqual_code": "x1"}
        self.assertEqual(
            problems_of(ingredients=[odd]),
            [
                "ingredients.csv:2: state 'frozen'",
                "ingredients.csv:2: ciqual_code: digits",
            ],
        )

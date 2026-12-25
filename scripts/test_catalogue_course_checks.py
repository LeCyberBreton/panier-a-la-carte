"""Tests for the foods served after the dish: cheeses and desserts."""

import tempfile
import unittest
from pathlib import Path

import check_catalogue
from catalogue_build import build_catalogue
from catalogue_fixture import INGREDIENT, write_catalogue
from catalogue_reader import read_catalogue

CHEESE = {**INGREDIENT, "food_group": "cheese"}
COURSE = {
    "ingredient": "test-leaf",
    "course": "cheese",
    "cheese_types": "soft|cow",
    "seasons": "",
}


def catalogue_of(**tables):
    """Write a catalogue with these tables and read it."""
    with tempfile.TemporaryDirectory() as folder:
        write_catalogue(folder, **tables)
        return read_catalogue(Path(folder))


def problems_of(*courses, ingredient=CHEESE):
    """Return the problems of a catalogue with these courses."""
    data = catalogue_of(ingredients=[ingredient], courses=courses)
    return check_catalogue.check_catalogue(data, with_output=False)


class CourseChecksTest(unittest.TestCase):
    def test_accepts_a_cheese_and_a_dessert(self):
        self.assertEqual(problems_of(COURSE), [])
        dessert = {**COURSE, "course": "dessert", "cheese_types": ""}
        self.assertEqual(problems_of(dessert, ingredient=INGREDIENT), [])

    def test_refuses_an_unknown_code_or_food(self):
        for column, value in (
            ("course", "starter"),
            ("cheese_types", "soft|moon"),
            ("seasons", "monsoon"),
            ("ingredient", "test-stem"),
        ):
            with self.subTest(column=column):
                self.assertTrue(problems_of({**COURSE, column: value}))

    def test_refuses_a_cheese_without_type_or_not_a_cheese(self):
        self.assertTrue(problems_of({**COURSE, "cheese_types": ""}))
        self.assertTrue(problems_of(COURSE, ingredient=INGREDIENT))

    def test_refuses_a_food_given_twice(self):
        found = problems_of(COURSE, COURSE)
        self.assertEqual(found, ["courses.csv:3: food given twice"])

    def test_gives_a_food_without_season_all_year(self):
        data = catalogue_of(ingredients=[CHEESE], courses=[COURSE])
        course = build_catalogue(data)["ingredients"][0]["course"]
        self.assertEqual(course["kind"], "cheese")
        self.assertEqual(course["types"], ["soft", "cow"])
        self.assertEqual(len(course["seasons"]), 4)


if __name__ == "__main__":
    unittest.main()

"""Tests for the recipes of the project (2.7, recettes de départ)."""

import tempfile
import unittest
from pathlib import Path

import check_catalogue
from catalogue_build import build_catalogue
from catalogue_fixture import INGREDIENT, write_catalogue
from catalogue_reader import read_catalogue

WEEK = "recipes: no balanced week"

RECIPE = {
    "id": "leaf-soup",
    "title": {"fr": "Soupe de feuilles", "en": "Leaf soup"},
    "servings": 4,
    "meals": ["dinner"],
    "prepMinutes": 10,
    "cookMinutes": 20,
    "restMinutes": None,
    "lines": [{"ingredient": "test-leaf", "quantity": 300, "optional": False}],
    "steps": {"fr": ["Cuire."], "en": ["Cook."]},
    "portable": False,
    "equipment": [],
    "main": "test-leaf",
    "seasons": ["winter"],
    "cost": 1,
    "lowIn": ["fructans", "lactose"],
}


def written(check, **tables):
    """Write a catalogue and return what `check` makes of it."""
    with tempfile.TemporaryDirectory() as folder:
        write_catalogue(folder, **tables)
        return check(read_catalogue(Path(folder)))


def problems_of(*recipes):
    """Return the problems of a catalogue holding these recipes, but the
    balance of a week, which a few recipes never reach."""
    found = written(
        lambda data: check_catalogue.check_catalogue(data, with_output=False),
        recipes=recipes,
    )
    return [p for p in found if not p.startswith(WEEK)]


class RecipeTest(unittest.TestCase):
    def test_builds_a_recipe_with_the_unit_of_each_line(self):
        catalogue = written(build_catalogue, recipes=[RECIPE])
        [recipe] = catalogue["recipes"]
        self.assertEqual(recipe["title"], RECIPE["title"])
        self.assertEqual(recipe["mainIngredientId"], "test-leaf")
        self.assertEqual(
            recipe["lines"],
            [
                {
                    "ingredientId": "test-leaf",
                    "quantity": 300,
                    "unit": INGREDIENT["unit"],
                    "optional": False,
                }
            ],
        )

    def test_accepts_a_valid_recipe(self):
        self.assertEqual(problems_of(RECIPE), [])

    def test_names_what_is_wrong(self):
        cases = [
            ({"meals": ["brunch"]}, "leaf-soup.json: meals is not valid"),
            ({"servings": 0}, "leaf-soup.json: servings is not valid"),
            ({"lowIn": ["inulin"]}, "leaf-soup.json: lowIn is not valid"),
            ({"title": {"fr": "Soupe"}}, "leaf-soup.json: title is not valid"),
            (
                {"steps": {"fr": ["Un.", "Deux."], "en": ["One."]}},
                "leaf-soup.json: steps is not valid",
            ),
            (
                {"main": "stem"},
                "leaf-soup.json: the main food is one of the lines",
            ),
            (
                {
                    "lines": [
                        {
                            "ingredient": "stem",
                            "quantity": 1,
                            "optional": False,
                        }
                    ]
                },
                "leaf-soup.json: unknown ingredient 'stem'",
            ),
        ]
        for change, problem in cases:
            self.assertIn(problem, problems_of({**RECIPE, **change}), change)

    def test_refuses_an_id_that_the_address_uses(self):
        found = problems_of({**RECIPE, "id": "new"})
        self.assertIn("new.json: id in lower case, words joined by -", found)


class MixTest(unittest.TestCase):
    def test_asks_for_a_third_of_vegetarian_recipes(self):
        meaty = {**INGREDIENT, "id": "test-ham", "diets": "meat|animal|pork"}
        ham = {
            **RECIPE,
            "id": "ham-soup",
            "lines": [
                {"ingredient": "test-ham", "quantity": 1, "optional": False}
            ],
            "main": "test-ham",
        }
        found = written(
            lambda data: check_catalogue.check_catalogue(
                data, with_output=False
            ),
            ingredients=[INGREDIENT, meaty],
            recipes=[
                RECIPE,
                ham,
                {**ham, "id": "ham-pie"},
                {**ham, "id": "ham-roll"},
            ],
        )
        self.assertIn("recipes: at least a third must be vegetarian", found)

    def test_asks_for_70_percent_of_recipes_low_in_fructans(self):
        high = {**RECIPE, "id": "rich-soup", "lowIn": ["lactose"]}
        found = problems_of(RECIPE, high)
        self.assertIn("recipes: at least 70 % must be low in fructans", found)

"""Tests for the balance of a week of project recipes (R11)."""

import tempfile
import unittest
from pathlib import Path

from catalogue_fixture import INGREDIENT, write_catalogue
from catalogue_reader import read_catalogue
from catalogue_recipe_week import brings, check_week, fits
from test_catalogue_recipes import RECIPE

GROUPS = ("vegetables", "oilyFish", "legumes", "wholegrain", "redMeat")
FOODS = [
    {**INGREDIENT, "id": f"test-{group.lower()}", "food_group": group}
    for group in GROUPS
]
BY_ID = {food["id"]: food for food in FOODS}


def recipe(name, meals, **grams):
    """Return a recipe for one, with grams of each test food."""
    lines = [
        {
            "ingredient": f"test-{group.lower()}",
            "quantity": weight,
            "optional": False,
        }
        for group, weight in grams.items()
    ]
    return {
        **RECIPE,
        "id": name,
        "servings": 1,
        "meals": meals,
        "lines": lines,
        "main": lines[0]["ingredient"],
    }


def balanced():
    """Return 14 lunches and dinners and 2 breakfasts that make a week."""
    mains = [
        recipe(f"main-{n}", ["lunch", "dinner"], vegetables=80, wholegrain=30)
        for n in range(10)
    ]
    mains += [
        recipe(f"fish-{n}", ["dinner"], oilyFish=100, vegetables=80)
        for n in range(2)
    ]
    mains += [
        recipe(f"pulse-{n}", ["lunch"], legumes=40, vegetables=80)
        for n in range(2)
    ]
    days = [
        recipe(f"oats-{n}", ["breakfast"], wholegrain=30) for n in range(2)
    ]
    return mains + days


def week_problems(recipes):
    """Return what the check makes of these recipes."""
    with tempfile.TemporaryDirectory() as folder:
        write_catalogue(folder, ingredients=FOODS, recipes=recipes)
        return check_week(read_catalogue(Path(folder)))


class WeekTest(unittest.TestCase):
    def test_counts_whole_portions_of_a_serving(self):
        found = brings(
            recipe("mix", ["lunch"], vegetables=170, oilyFish=99, redMeat=120),
            BY_ID,
        )
        self.assertEqual(found["vegetables"], 2)
        self.assertEqual(found["fruitVegetables"], 2)
        self.assertEqual(found["fish"], 0)
        self.assertEqual(found["redMeat"], 120)

    def test_keeps_meat_within_its_weekly_limit(self):
        self.assertTrue(fits([{"redMeat": 400}], {"redMeat": 100}))
        self.assertFalse(fits([{"redMeat": 400}], {"redMeat": 101}))

    def test_accepts_recipes_that_make_a_balanced_week(self):
        self.assertEqual(week_problems(balanced()), [])

    def test_asks_for_recipes_when_a_guideline_is_missed(self):
        recipes = [r for r in balanced() if not r["id"].startswith("fish")]
        [found] = week_problems(recipes)
        self.assertTrue(found.startswith("recipes: no balanced week, add"))
        self.assertIn("12 of 14 lunches and dinners", found)
        self.assertIn("fish 0 of 2", found)
        self.assertIn("oilyFish 0 of 1", found)


if __name__ == "__main__":
    unittest.main()

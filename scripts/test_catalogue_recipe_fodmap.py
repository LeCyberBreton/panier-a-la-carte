"""Tests for the sub-groups a recipe of the project is declared low in."""

import tempfile
import unittest
from pathlib import Path

from catalogue_fixture import CUTOFF, content, write_catalogue
from catalogue_reader import read_catalogue
from catalogue_recipe_fodmap import check_low_in
from test_catalogue_recipes import RECIPE


def low_in_problems(recipe, contents):
    """Return what the check makes of one recipe and some contents."""
    with tempfile.TemporaryDirectory() as folder:
        write_catalogue(
            folder, contents=contents, cutoffs=[CUTOFF], recipes=[recipe]
        )
        return check_low_in(read_catalogue(Path(folder)))


class LowInTest(unittest.TestCase):
    def test_refuses_a_serving_above_the_limit(self):
        # 300 g for 4 is 75 g a serving; 0.20 x 100 / 2 gives 10 g.
        found = low_in_problems(RECIPE, [content("2")])
        self.assertEqual(
            found,
            [
                "leaf-soup.json: test-leaf is above its fructans limit "
                "(75.0 g a serving, limit 10 g)"
            ],
        )

    def test_accepts_a_serving_within_the_limit(self):
        # 0.20 x 100 / 0.2 gives 100 g.
        self.assertEqual(low_in_problems(RECIPE, [content("0.2")]), [])

    def test_ignores_what_is_not_declared(self):
        recipe = {**RECIPE, "lowIn": ["lactose"]}
        self.assertEqual(low_in_problems(recipe, [content("2")]), [])

    def test_ignores_a_content_of_another_state(self):
        self.assertEqual(
            low_in_problems(RECIPE, [content("2", state="dry")]), []
        )

    def test_keeps_the_highest_content(self):
        found = low_in_problems(RECIPE, [content("0.2"), content("2")])
        self.assertEqual(len(found), 1)


if __name__ == "__main__":
    unittest.main()

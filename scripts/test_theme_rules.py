"""Tests for the theme rules."""

import unittest
from pathlib import Path

from theme_pairs import theme_css
from theme_rules import (
    THEME_CSS_PATH,
    contrast,
    contrast_problems,
    count_literals,
    literal_problems,
    read_themes,
)

ROOT = Path(__file__).resolve().parent.parent
GOOD = """
:root { --color-text: #000000; --color-bg: #ffffff; }
:root[data-theme="dark"] { --color-text: #ffffff; --color-bg: #000000; }
"""


class ContrastTest(unittest.TestCase):
    def test_computes_the_known_ratios(self):
        self.assertAlmostEqual(contrast("#000000", "#ffffff"), 21.0)
        self.assertAlmostEqual(contrast("#777777", "#777777"), 1.0)

    def test_reads_the_dark_theme_over_the_light_one(self):
        themes = read_themes(GOOD)
        self.assertEqual(themes["light"]["text"], "#000000")
        self.assertEqual(themes["dark"]["text"], "#ffffff")

    def test_dark_theme_keeps_the_light_tokens_it_does_not_change(self):
        css = (
            ":root { --color-bg: #ffffff; }\n" + ':root[data-theme="dark"] { }'
        )
        self.assertEqual(read_themes(css)["dark"], {"bg": "#ffffff"})

    def test_reports_a_missing_dark_theme(self):
        found = contrast_problems(":root { --color-bg: #ffffff; }")
        self.assertEqual(found, [f"{THEME_CSS_PATH}: no dark theme"])

    def test_reports_a_missing_token(self):
        self.assertTrue(
            any("is missing" in p for p in contrast_problems(GOOD))
        )

    def test_reports_a_weak_pair(self):
        weak = """
        :root { --color-text: #aaaaaa; --color-bg: #ffffff; }
        :root[data-theme="dark"] { }
        """
        found = contrast_problems(weak)
        self.assertTrue(
            any("--color-text on --color-bg is 2.3" in p for p in found)
        )

    def test_the_tokens_of_the_application_are_readable(self):
        self.assertEqual(contrast_problems(theme_css(ROOT)), [])


class LiteralTest(unittest.TestCase):
    def test_counts_each_kind_of_hard_coded_value(self):
        css = """
        /* color: #fff; */
        .a { color: #fff; padding: 1rem; border-radius: 8px; font-size: 0.875rem; }
        .b { border: 2px solid var(--c, #1f6b4a); transition: opacity 200ms; }
        .c { box-shadow: 0 1px 2px rgb(0 0 0 / 50%); font-family: system-ui; }
        """
        self.assertEqual(
            dict(count_literals(css)),
            {
                "color": 3,
                "space": 1,
                "radius": 1,
                "font": 2,
                "time": 1,
                "shadow": 1,
            },
        )

    def test_accepts_tokens_zero_auto_and_percentages(self):
        css = """
        .a { color: var(--color-text); padding: var(--space-2); margin: 0 auto;
             border-radius: 50%; border-radius: var(--radius-card); gap: 0;
             box-shadow: var(--shadow-card); font-family: var(--font-body);
             transition: opacity var(--duration-base); }
        """
        self.assertEqual(dict(count_literals(css)), {})

    def test_baseline_allows_the_old_value_but_not_a_new_one(self):
        self.assertEqual(
            literal_problems({"a.css": {"color": 2}}, {"a.css": {"color": 2}}),
            [],
        )
        found = literal_problems(
            {"a.css": {"color": 3}}, {"a.css": {"color": 2}}
        )
        self.assertIn("3 hard-coded color value(s), 2 allowed", found[0])
        self.assertEqual(len(literal_problems({"b.css": {"space": 1}}, {})), 1)

    def test_baseline_must_go_down_when_a_value_is_removed(self):
        found = literal_problems(
            {"a.css": {"color": 1}}, {"a.css": {"color": 2}}
        )
        self.assertIn("baseline is 2, 1 left", found[0])


if __name__ == "__main__":
    unittest.main()

"""Tests for the release check."""

import unittest

from check_release import problems_for

CHANGELOG = (
    "# Changelog\n\n## [Unreleased]\n\n## [0.1.0] - 2026-12-10\n- First.\n"
)


class ReleaseTest(unittest.TestCase):
    def test_accepts_a_consistent_release(self):
        self.assertEqual(problems_for("v0.1.0", "0.1.0", CHANGELOG, True), [])

    def test_accepts_a_heading_without_brackets(self):
        changelog = "## 0.1.0\n"
        self.assertEqual(problems_for("v0.1.0", "0.1.0", changelog, True), [])

    def test_refuses_a_tag_that_is_not_a_version(self):
        for tag in ("0.1.0", "v0.1", "v0.1.0-rc1", "release", "v0.1.0.1000"):
            with self.subTest(tag=tag):
                self.assertEqual(
                    len(problems_for(tag, "0.1.0", CHANGELOG, True)), 1
                )

    def test_refuses_a_version_that_package_json_does_not_have(self):
        found = problems_for("v0.1.0", "0.0.0", CHANGELOG, True)
        self.assertEqual(len(found), 1)
        self.assertIn("package.json", found[0])

    def test_refuses_a_version_without_a_changelog_entry(self):
        found = problems_for("v0.2.0", "0.2.0", CHANGELOG, True)
        self.assertEqual(len(found), 1)
        self.assertIn("CHANGELOG", found[0])

    def test_does_not_mistake_a_longer_version_for_the_entry(self):
        changelog = "## [0.10.0]\n"
        self.assertEqual(
            len(problems_for("v0.1.0", "0.1.0", changelog, True)), 1
        )

    def test_refuses_a_tag_outside_main(self):
        found = problems_for("v0.1.0", "0.1.0", CHANGELOG, False)
        self.assertEqual(len(found), 1)
        self.assertIn("main", found[0])

    def test_lists_every_problem_at_once(self):
        self.assertEqual(
            len(problems_for("v0.3.0", "0.1.0", CHANGELOG, False)), 3
        )


if __name__ == "__main__":
    unittest.main()

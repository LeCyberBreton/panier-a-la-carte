"""Tests for the length limits."""

import unittest

from check_file_length import check_content, line_limit


class FileLengthTest(unittest.TestCase):
    def test_applies_a_limit_to_code_and_specifications(self):
        self.assertEqual(line_limit("src/app/App.jsx"), 150)
        self.assertEqual(line_limit("scripts/check.py"), 150)
        self.assertEqual(line_limit("Specs/1-a/1.1-index.md"), 100)

    def test_ignores_tests_data_and_other_documents(self):
        for path in (
            "src/app/App.test.jsx",
            "scripts/test_check.py",
            "package-lock.json",
            ".github/pull_request_template.md",
        ):
            with self.subTest(path=path):
                self.assertIsNone(line_limit(path))

    def test_ignores_only_the_template_folder_at_the_root(self):
        self.assertIsNone(line_limit("test/privacy/rules.mjs"))
        self.assertEqual(line_limit("src/test/rules.mjs"), 150)
        self.assertEqual(line_limit("scripts/test.py"), 150)

    def test_reports_a_file_only_past_the_limit(self):
        self.assertEqual(check_content("a.js", "x\n" * 150), [])
        found = check_content("a.js", "x\n" * 151)
        self.assertEqual(found, ["a.js: 151 lines, limit 150"])

    def test_reports_a_long_python_function(self):
        body = "    x = 1\n"
        self.assertEqual(check_content("a.py", "def f():\n" + body * 39), [])
        found = check_content("a.py", "def f():\n" + body * 40)
        self.assertEqual(found, ["a.py: function f has 41 lines, limit 40"])


if __name__ == "__main__":
    unittest.main()

"""Tests for the commit message check. All data here is fictive."""

import unittest

from check_commit_message import SCISSORS, check_message


class CheckMessageTest(unittest.TestCase):
    def test_accepts_a_plain_message(self):
        message = "feat(shopping): add aisle order\n\nKeep user sessions.\n"
        self.assertEqual(check_message(message), [])

    def test_rejects_co_author_line(self):
        message = "fix: typo\n\nCo-Authored-By: Someone\n"
        self.assertEqual(check_message(message), [(3, "co-author line")])

    def test_rejects_session_link(self):
        for line in (
            "https://tool.example.com/session_0123",
            "Tool-Session: https://tool.example.com/0123",
        ):
            with self.subTest(line=line):
                found = check_message("fix: typo\n\n" + line)
                self.assertEqual(found, [(3, "session link")])

    def test_rejects_tool_signature(self):
        found = check_message("fix: typo\n\nGenerated with a tool\n")
        self.assertEqual(found, [(3, "tool signature")])

    def test_checks_every_line_of_a_raw_text(self):
        message = f"fix: typo\n# Co-authored-by: x\n{SCISSORS}\n"
        message += "Co-authored-by: y\n"
        found = check_message(message, raw=True)
        self.assertEqual(found, [(4, "co-author line")])
        heading = "## Notes\n# Generated with a tool\n"
        found = check_message(heading, raw=True)
        self.assertEqual(found, [(2, "tool signature")])

    def test_ignores_git_comments_and_diff(self):
        message = f"fix: typo\n# Co-authored-by: x\n{SCISSORS}\n+06"
        self.assertEqual(check_message(message), [])


if __name__ == "__main__":
    unittest.main()

"""Tests for the history check, on a throwaway repository."""

import os
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from check_history import check_messages, check_versions, parse_raw_log
from check_push import check_commits
from identity_rules import DEPENDABOT, DEPENDABOT_TRAILERS

AT = "@"


def run(*args):
    subprocess.run(["git", *args], capture_output=True, check=True)


def commit(message, *options):
    run("add", "-A")
    run(
        "-c", "core.hooksPath=none", "commit", "-q", "-m", message, *options
    )  # fmt: skip


class ParseRawLogTest(unittest.TestCase):
    def test_skips_deletions_and_keeps_each_version_once(self):
        added = f":000000 100644 {'0' * 40} {'a' * 40} A\0one.md\0"
        deleted = f":100644 000000 {'a' * 40} {'0' * 40} D\0one.md\0"
        found = parse_raw_log("\n" + added + deleted + added)
        self.assertEqual(found, [("a" * 40, "one.md")])


class HistoryTest(unittest.TestCase):
    def setUp(self):
        # The identities of the environment would replace the ones set below.
        kept = {k: v for k, v in os.environ.items() if k[:4] != "GIT_"}
        environment = mock.patch.dict(os.environ, kept, clear=True)
        environment.start()
        self.addCleanup(environment.stop)
        previous = os.getcwd()
        folder = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(folder.cleanup)
        self.addCleanup(os.chdir, previous)
        os.chdir(folder.name)
        run("init", "-q")
        run("config", "user.name", "Test")
        run("config", "user.email", "test" + AT + "example.com")
        run("config", "commit.gpgsign", "false")

    def test_finds_data_removed_by_a_later_commit(self):
        Path("notes.md").write_text("jean" + AT + "mail.fr\n")
        commit("docs: add notes")
        Path("notes.md").unlink()
        commit("docs: remove notes")
        found = check_versions(["HEAD"], [])
        self.assertEqual(len(found), 1)
        self.assertTrue(found[0].startswith("notes.md@"))
        self.assertTrue(found[0].endswith(":1: email address"))

    def test_finds_a_co_author_in_an_old_message(self):
        Path("a.md").write_text("a\n")
        commit("docs: a\n\nCo-authored-by: Someone")
        Path("b.md").write_text("b\n")
        commit("docs: b")
        found = check_messages(["HEAD"], [])
        self.assertEqual(len(found), 1)
        self.assertTrue(found[0].endswith("co-author line"))

    def test_accepts_dependabot_as_an_author_only(self):
        name, email = DEPENDABOT
        message = "build: bump a tool\n\n" + "\n".join(DEPENDABOT_TRAILERS)
        Path("a.md").write_text("a\n")
        commit(message, f"--author={name} <{email}>")
        self.assertEqual(check_messages(["HEAD"], []), [])
        # The committer of this throwaway repository is still refused.
        found = check_commits(["HEAD"])
        self.assertEqual(len(found), 1)
        self.assertTrue(found[0].endswith("wrong committer"))

    def test_keeps_refusing_these_lines_from_anyone_else(self):
        Path("a.md").write_text("a\n")
        commit("build: bump a tool\n\n" + "\n".join(DEPENDABOT_TRAILERS))
        found = check_messages(["HEAD"], [])
        self.assertEqual(len(found), 2)
        self.assertTrue(found[0].endswith("line 3: email address"))
        self.assertTrue(found[1].endswith("line 4: co-author line"))

    def test_refuses_any_other_co_author_from_dependabot(self):
        name, email = DEPENDABOT
        others = ("Co-authored-by: Someone", f"{DEPENDABOT_TRAILERS[1]} x")
        Path("a.md").write_text("a\n")
        commit(
            "build: bump a tool\n\n" + "\n".join(others),
            f"--author={name} <{email}>",
        )
        found = check_messages(["HEAD"], [])
        self.assertEqual(len(found), 2)
        self.assertTrue(all(f.endswith("co-author line") for f in found))


if __name__ == "__main__":
    unittest.main()

"""Tests for the identity rules. All data here is fictive."""

import unittest

from identity_rules import (
    DEPENDABOT,
    is_publishable,
    is_publishable_author,
    is_publishable_committer,
)
from privacy_rules import OWNER

AT = "@"
GITHUB_EMAIL = f"12345+{OWNER}{AT}users.noreply.github.com"
WEB_EMAIL = "noreply" + AT + "github.com"


class IdentityTest(unittest.TestCase):
    def test_accepts_the_owner_with_the_github_address(self):
        self.assertTrue(is_publishable(OWNER, GITHUB_EMAIL))

    def test_lets_github_commit_but_never_author(self):
        self.assertTrue(is_publishable_committer("GitHub", WEB_EMAIL))
        self.assertTrue(is_publishable_committer(OWNER, GITHUB_EMAIL))
        self.assertFalse(is_publishable("GitHub", WEB_EMAIL))
        self.assertFalse(is_publishable_committer("Someone", WEB_EMAIL))

    def test_lets_dependabot_author_but_never_commit_or_tag(self):
        name, email = DEPENDABOT
        self.assertTrue(is_publishable_author(name, email))
        self.assertTrue(is_publishable_author(OWNER, GITHUB_EMAIL))
        self.assertFalse(is_publishable(name, email))
        self.assertFalse(is_publishable_committer(name, email))
        self.assertFalse(is_publishable_author(name, GITHUB_EMAIL))
        self.assertFalse(is_publishable_author("Someone", email))

    def test_rejects_the_masked_address_written_as_an_example(self):
        example = f"<id>+{OWNER}{AT}users.noreply.github.com"
        self.assertFalse(is_publishable(OWNER, example))

    def test_rejects_every_other_identity(self):
        for name, email in (
            ("Someone", GITHUB_EMAIL),
            (OWNER, "ADRESSE" + AT + "users.noreply.github.com"),
            (OWNER, f"martin{AT}example.com"),
            (OWNER, f"{OWNER}{AT}example.invalid"),
        ):
            with self.subTest(name=name, email=email):
                self.assertFalse(is_publishable(name, email))


if __name__ == "__main__":
    unittest.main()

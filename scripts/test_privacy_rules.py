"""Tests for the privacy rules. All data here is fictive.

Forbidden samples are built from pieces so that this file passes the check.
"""

import time
import unittest

from privacy_rules import OWNER, scan_file, scan_line, scan_path

AT = "@"


class ScanLineTest(unittest.TestCase):
    def test_rejects_forbidden_samples(self):
        samples = {
            "email address": "jean.martin" + AT + "mail.fr",
            "phone number": "06 " + "00 00 00 00",
            "local user path": "C:" + "\\Users\\" + "someone\\file",
            "private key": "-----BEGIN " + "PRIVATE KEY-----",
            "access token": "gh" + "p_" + "a" * 36,
            "hard-coded secret": "api_key = " + '"' + "x1" * 8 + '"',
        }
        for rule, sample in samples.items():
            with self.subTest(rule=rule):
                self.assertIn(rule, scan_line(sample))

    def test_rejects_unreplaced_address_template(self):
        sample = "ADRESSE" + AT + "users.noreply.github.com"
        self.assertEqual(scan_line(sample), ["email address"])

    def test_accepts_owner_and_fictive_addresses(self):
        for address in (
            f"12345+{OWNER}{AT}users.noreply.github.com",
            f"martin{AT}example.com",
        ):
            with self.subTest(address=address):
                self.assertEqual(scan_line(address), [])

    def test_accepts_only_the_exact_masked_address_example(self):
        address = f"+{OWNER}{AT}users.noreply.github.com"
        self.assertEqual(scan_line(f'user.email "<id>{address}"'), [])
        for sample in (
            address,
            f"<name>{address}",
            f"<id>x{address}",
            f"<id>+Someone{AT}users.noreply.github.com",
            f"<id>{address}.fr",
        ):
            with self.subTest(sample=sample):
                self.assertEqual(scan_line(sample), ["email address"])

    def test_accepts_ordinary_text(self):
        for line in (
            '"react": "npm:react@19.0.0"',
            "2026-11-28T15:40:00+01:00",
            "const token = readToken();",
            f"https://github.com/{OWNER}",
        ):
            with self.subTest(line=line):
                self.assertEqual(scan_line(line), [])

    def test_stays_fast_on_a_very_long_line(self):
        for line in ("a" * 700_000, "token" * 100_000):
            start = time.perf_counter()
            self.assertEqual(scan_line(line), [])
            self.assertLess(time.perf_counter() - start, 2)

    def test_finds_private_terms_whatever_the_case(self):
        found = scan_line("Shop: ZORBLAX", ["zorblax"])
        self.assertEqual(found, ["private term"])


class ScanFileTest(unittest.TestCase):
    def test_rejects_forbidden_paths(self):
        for path in (
            ".env",
            "app/.env.local",
            "courses-2026-S49.json.txt",
            "private/notes.md",
        ):
            with self.subTest(path=path):
                self.assertTrue(scan_path(path))

    def test_accepts_backup_source_folder(self):
        self.assertEqual(scan_path("src/features/backup/export.js"), [])

    def test_rejects_a_renamed_export(self):
        content = b'{"format": "fodmap-app", "exportedAt": "2026-11-28"}'
        found = scan_file("data.json", content)
        self.assertIn((0, "application export"), found)

    def test_rejects_binary_content(self):
        found = scan_file("photo.png", b"\x89PNG\0\0")
        self.assertEqual(found, [(0, "unreadable file, cannot be checked")])

    def test_reports_the_line_number(self):
        content = ("ok\njean" + AT + "mail.fr\n").encode()
        self.assertEqual(
            scan_file("notes.md", content), [(2, "email address")]
        )


if __name__ == "__main__":
    unittest.main()

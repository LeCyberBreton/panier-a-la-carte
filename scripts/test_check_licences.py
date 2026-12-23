"""Tests for the licence check. Package names are fictive."""

import unittest

from check_licences import npm_dependencies, refused
from licence_rules import SHIPPED, TOOLS, is_allowed


class IsAllowedTest(unittest.TestCase):
    def test_keeps_tool_licences_out_of_shipped_code(self):
        for licence in ("MPL-2.0", "PSF-2.0", "BlueOak-1.0.0"):
            with self.subTest(licence=licence):
                self.assertTrue(is_allowed(licence, TOOLS))
                self.assertFalse(is_allowed(licence, SHIPPED))

    def test_refuses_copyleft_unknown_and_missing_licences(self):
        for licence in ("GPL-3.0", "AGPL-3.0-only", "Custom", "", None):
            with self.subTest(licence=licence):
                self.assertFalse(is_allowed(licence, TOOLS))

    def test_reads_expressions(self):
        self.assertTrue(is_allowed("(GPL-3.0 OR MIT)", SHIPPED))
        self.assertTrue(is_allowed("MIT AND ISC", SHIPPED))
        self.assertFalse(is_allowed("MIT AND GPL-3.0", TOOLS))
        self.assertFalse(is_allowed("(MIT OR ISC) AND GPL-3.0", TOOLS))


class NpmDependenciesTest(unittest.TestCase):
    def test_treats_service_worker_packages_as_shipped(self):
        tool = {"version": "1.0.0", "license": "MPL-2.0", "dev": True}
        lock = {
            "packages": {
                "": {},
                "node_modules/workbox-core": tool,
                "node_modules/workbox-build": tool,
                "node_modules/a/node_modules/fictive": tool,
            }
        }
        found = refused(npm_dependencies(lock))
        self.assertEqual(found, ["workbox-core 1.0.0: MPL-2.0 (shipped)"])


if __name__ == "__main__":
    unittest.main()

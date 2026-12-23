"""Tests for the weight check."""

import tempfile
import unittest
from pathlib import Path

from check_weight import problems_for, weight_of


class WeightTest(unittest.TestCase):
    def test_accepts_a_build_within_the_budget(self):
        self.assertEqual(problems_for(1_000, 2_000), [])
        self.assertEqual(problems_for(2_000, 2_000), [])

    def test_refuses_a_build_over_the_budget(self):
        self.assertEqual(len(problems_for(2_001, 2_000)), 1)

    def test_counts_every_file_of_the_folder(self):
        with tempfile.TemporaryDirectory() as folder:
            Path(folder, "a.js").write_bytes(b"x" * 10)
            Path(folder, "sub").mkdir()
            Path(folder, "sub", "b.css").write_bytes(b"y" * 5)
            self.assertEqual(weight_of(folder), 15)


if __name__ == "__main__":
    unittest.main()

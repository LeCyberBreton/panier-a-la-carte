"""Tests for the images of the README. All data here is fictive."""

import unittest

from privacy_rules import scan_file

PATH = "documentation/images/hero.webp"
UNREADABLE = [(0, "unreadable file, cannot be checked")]


def block(name, data):
    """Build one block of a WebP file."""
    padding = b"\0" * (len(data) % 2)
    return name + len(data).to_bytes(4, "little") + data + padding


def webp(*blocks):
    """Build a WebP file from its blocks."""
    body = b"WEBP" + b"".join(blocks)
    return b"RIFF" + len(body).to_bytes(4, "little") + body


PICTURE = block(b"VP8 ", b"\0\1\2")


class ReadmeImageTest(unittest.TestCase):
    def test_accepts_a_picture_alone(self):
        self.assertEqual(scan_file(PATH, webp(PICTURE)), [])

    def test_rejects_metadata(self):
        for name in (b"EXIF", b"XMP ", b"ICCP", b"note"):
            with self.subTest(name=name):
                content = webp(PICTURE, block(name, b"\0place"))
                self.assertEqual(scan_file(PATH, content), UNREADABLE)

    def test_rejects_data_after_the_picture(self):
        content = webp(PICTURE) + b"\0hidden"
        self.assertEqual(scan_file(PATH, content), UNREADABLE)

    def test_rejects_another_format_or_a_cut_file(self):
        for content in (b"\x89PNG\0\0", webp(PICTURE)[:-2], webp()):
            with self.subTest(content=content):
                self.assertNotEqual(scan_file(PATH, content), [])

    def test_rejects_another_place(self):
        for path in ("photo.webp", "documentation/images/hero.png"):
            with self.subTest(path=path):
                self.assertEqual(scan_file(path, webp(PICTURE)), UNREADABLE)


if __name__ == "__main__":
    unittest.main()

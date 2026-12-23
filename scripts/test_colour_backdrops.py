"""The coloured backgrounds, light and dark, keep the colours of the tokens
and their weight (C4, COL-04, FND-08, THM-01)."""

import json
import unittest
import xml.etree.ElementTree as ET

from colour_backdrops import FOLDER, NS, style_text, tag

THEMES = (("light", ""), ("dark", "-dark"))

LIMIT = 20_000


class BackdropTest(unittest.TestCase):
    def setUp(self):
        text = (FOLDER / "colours.json").read_text(encoding="utf-8")
        self.pages = list(json.loads(text))

    def test_each_page_has_its_coloured_drawing(self):
        names = {path.stem for path in FOLDER.glob("*.svg")}
        wanted = {page + end for page in self.pages for _, end in THEMES}
        self.assertEqual(names, wanted)

    def test_the_colours_are_those_of_the_tokens(self):
        for page in self.pages:
            for theme, end in THEMES:
                svg = ET.parse(FOLDER / f"{page}{end}.svg").getroot()
                used = sorted({e.get("class") for e in svg if tag(e) == "use"})
                style = svg.find(f"{{{NS}}}style").text
                self.assertEqual(style, style_text(used, theme), page + end)

    def test_each_drawing_weighs_20_kb_at_most(self):
        for path in FOLDER.glob("*.svg"):
            self.assertLessEqual(path.stat().st_size, LIMIT, path.name)


if __name__ == "__main__":
    unittest.main()

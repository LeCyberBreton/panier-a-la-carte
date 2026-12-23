"""Colour the illustrated backgrounds (C4, COL-04).

Each object of a scene becomes an alpha mask filled with one colour of the
item drawings (--color-food-*). Each scene has a light drawing and a dark
one (name-dark.svg), since a drawing shown as an image cannot see the theme
chosen in the application (THM-01).
Objects that follow each other in one colour share a mask, so the order of
the scene stays. The colour of each object, by its rank in the plain drawing,
is in src/ui/backgrounds/colours.json. Run again after a change of the
tokens: a coloured drawing only gets its colours rewritten, in both files. After a change
of colours.json, run it on the plain drawing of the history.
"""

import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FOLDER = ROOT / "src/ui/backgrounds"
NS = "http://www.w3.org/2000/svg"
SKIP = {"defs", "style", "title", "desc", "mask", "clipPath"}
FOOD = re.compile(r"--color-food-([a-z]+):\s*(#[0-9a-f]{6});")
DARK = ':root[data-theme="dark"]'
LONG = re.compile(r"(\d+\.\d)\d+")
GAP = re.compile(r">\s+<")

ET.register_namespace("", NS)


def tag(element):
    return element.tag.split("}")[-1]


def food_colours():
    """Return the item colours of the light and of the dark theme."""
    css = (ROOT / "src/ui/theme/tokens.css").read_text(encoding="utf-8")
    light, _, dark = css.partition(DARK)
    return dict(FOOD.findall(light)), dict(FOOD.findall(dark))


def style_text(names, theme="light"):
    """The style of a drawing: its masks and its colours in one theme."""
    colours = food_colours()[theme == "dark"]
    rule = "".join(f".{n}{{fill:{colours[n]}}}" for n in names)
    return f"mask[id^=z]{{mask-type:alpha}}{rule}"


def write(svg, path):
    text = ET.tostring(svg, encoding="unicode")
    text = GAP.sub("><", LONG.sub(r"\1", text)).replace(" />", "/>")
    path.write_text(text + "\n", encoding="utf-8")
    return len(text.encode("utf-8"))


def objects_of(svg):
    """Return the objects of a scene: (wrapper attributes, element)."""
    found = [(None, e) for e in svg if tag(e) not in SKIP]
    while len(found) == 1 and tag(found[0][1]) == "g":
        outer = found[0][1]
        found = [(dict(outer.attrib), e) for e in outer]
    return found


def colour_of(index, plan):
    for name, indexes in plan.items():
        if name != "default" and index in indexes:
            return name
    return plan["default"]


def runs_of(svg, plan):
    """Group the objects that follow each other in one colour, so that the
    order of the scene, front and back, stays the same."""
    runs = []
    for index, (wrapper, element) in enumerate(objects_of(svg)):
        name = colour_of(index, plan)
        if not runs or runs[-1][0] != name:
            runs.append((name, []))
        runs[-1][1].append((wrapper, element))
    return runs


def convert(svg, plan):
    """Turn each run of objects into a mask filled with its colour."""
    defs = svg.find(f"{{{NS}}}defs")
    if defs is None:
        defs = ET.Element(f"{{{NS}}}defs")
        svg.insert(0, defs)
    shapes = []
    for index, (name, members) in enumerate(runs_of(svg, plan)):
        mask = ET.SubElement(defs, f"{{{NS}}}mask", id=f"z{index}")
        for wrapper, element in members:
            holder = mask
            if wrapper is not None:
                holder = ET.SubElement(mask, f"{{{NS}}}g", wrapper)
            holder.append(element)
        paint = ET.Element(f"{{{NS}}}use", href="#zp", mask=f"url(#z{index})")
        paint.set("class", name)
        shapes.append(paint)
    ET.SubElement(defs, f"{{{NS}}}rect", id="zp", width="100%", height="100%")
    _, _, width, height = svg.get("viewBox").split()
    page = {"width": width, "height": height, "fill": "#fff"}
    blank = ET.SubElement(defs, f"{{{NS}}}rect", id="zw", attrib=page)
    for holder in svg.iter():
        for index, child in enumerate(holder):
            if child is not blank and tag(child) == "rect":
                if child.attrib == page:
                    holder[index] = ET.Element(f"{{{NS}}}use", href="#zw")
    for child in [e for e in svg if tag(e) not in {"defs", "style"}]:
        svg.remove(child)
    svg.extend(shapes)
    for element in svg.iter():
        for key in ("stroke-linecap", "stroke-linejoin"):
            if element.get(key) == "round":
                del element.attrib[key]
    svg.set("stroke-linecap", "round")
    svg.set("stroke-linejoin", "round")


def colour(path, plan):
    svg = ET.fromstring(path.read_text(encoding="utf-8"))
    style = svg.find(f"{{{NS}}}style")
    if style is None:
        convert(svg, plan)
        style = ET.Element(f"{{{NS}}}style")
        svg.insert(0, style)
    used = sorted({e.get("class") for e in svg if tag(e) == "use"})
    sizes = []
    for theme, target in (("light", path), ("dark", dark_path(path))):
        style.text = style_text(used, theme)
        sizes.append(write(svg, target))
    return max(sizes)


def dark_path(path):
    return path.with_name(f"{path.stem}-dark.svg")


def main():
    plans = json.loads((FOLDER / "colours.json").read_text(encoding="utf-8"))
    for page, plan in plans.items():
        size = colour(FOLDER / f"{page}.svg", plan)
        print(f"{page}: {size} bytes for the larger file")
    return 0


if __name__ == "__main__":
    sys.exit(main())

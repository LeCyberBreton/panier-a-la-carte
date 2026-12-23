"""The colour pairs whose contrast is checked (DSG-02, ACC-02), and the
style sheets that hold the colour tokens."""

DARK_MARK = ':root[data-theme="dark"]'
THEME_PATHS = ("src/ui/theme/tokens.css", "src/ui/theme/colours.css")


def theme_css(root):
    """Join the token sheets: every light part, then every dark part."""
    parts = [
        (root / path).read_text(encoding="utf-8").partition(DARK_MARK)
        for path in THEME_PATHS
    ]
    light = "".join(part[0] for part in parts)
    return light + DARK_MARK + "".join(part[2] for part in parts)


TEXT, UI = 4.5, 3.0

# (foreground, background, minimum ratio): text 4.5:1, icons and borders 3:1.
PAIRS = (
    ("text", "bg", TEXT),
    ("text", "surface", TEXT),
    ("text", "chip", TEXT),
    ("text-muted", "bg", TEXT),
    ("text-muted", "surface", TEXT),
    ("text-muted", "chip", TEXT),
    ("on-accent", "accent", TEXT),
    ("accent", "bg", TEXT),
    ("accent", "surface", TEXT),
    ("accent", "chip", UI),
    ("ok", "bg", TEXT),
    ("ok", "surface", TEXT),
    ("ok", "chip", UI),
    ("warn", "bg", TEXT),
    ("warn", "surface", TEXT),
    ("warn", "chip", UI),
    ("danger", "bg", TEXT),
    ("danger", "surface", TEXT),
    ("danger", "chip", UI),
    ("danger", "danger-soft", UI),
    ("line-strong", "bg", UI),
    ("line-strong", "surface", UI),
)

# Aisle drawings are icons on their pale ground, and the in-store headings
# words on it (C3); the current tab is a
# word on its chip (C6).
AISLES = (
    "vegetables bakery meat-fish chilled frozen savoury sweet drinks "
    "hygiene household other"
).split()
TABS = "shopping menus recipes journal household".split()
PAIRS += tuple((f"aisle-{a}-ink", f"aisle-{a}", UI) for a in AISLES)
PAIRS += tuple(("text", f"aisle-{a}", TEXT) for a in AISLES)
# The words of "all done" on the pale green (C5).
PAIRS += (("ok", "aisle-vegetables", TEXT),)
PAIRS += tuple((f"tab-{n}-ink", f"tab-{n}", TEXT) for n in TABS)

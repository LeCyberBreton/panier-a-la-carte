"""Rules of the visual theme (DSG-01, DSG-02): readable colour pairs in both
themes, and no value written in a screen: screens use the tokens."""

import re
from collections import Counter

from theme_pairs import PAIRS

THEME_CSS_PATH = "src/ui/theme/tokens.css"
BASELINE_PATH = "scripts/theme_baseline.json"
DARK_MARK = ':root[data-theme="dark"]'

COLOR_TOKEN = re.compile(r"--color-([\w-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;")
DECLARATION = re.compile(r"([\w-]+)\s*:\s*([^;{}]+);")
COLOR_LITERAL = re.compile(
    r"#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\("
)
SIZE_LITERAL = re.compile(r"(\d*\.?\d+)(?:px|rem|em)\b")
TIME_LITERAL = re.compile(r"\b\d*\.?\d+m?s\b")
SPACE_PROPERTY = re.compile(
    r"(?:padding|margin)(?:-[a-z]+)?|(?:row-|column-)?gap"
)


def read_themes(css):
    """Return the colour tokens of the light and of the dark theme."""
    light_part, _, dark_part = css.partition(DARK_MARK)
    light = dict(COLOR_TOKEN.findall(light_part))
    return {
        "light": light,
        "dark": {**light, **dict(COLOR_TOKEN.findall(dark_part))},
    }


def luminance(color):
    """Relative luminance of a #rrggbb colour (WCAG 2)."""
    channels = [int(color[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    r, g, b = (
        c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
        for c in channels
    )
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(first, second):
    """Contrast ratio of two #rrggbb colours."""
    high, low = sorted((luminance(first), luminance(second)), reverse=True)
    return (high + 0.05) / (low + 0.05)


def contrast_problems(css):
    """Return the colour pairs that are too weak, or missing."""
    if DARK_MARK not in css:
        return [f"{THEME_CSS_PATH}: no dark theme"]
    problems = []
    for theme, colors in read_themes(css).items():
        for fore, back, minimum in PAIRS:
            if fore not in colors or back not in colors:
                problems.append(
                    f"{theme}: --color-{fore} or --color-{back} is missing"
                )
                continue
            ratio = contrast(colors[fore], colors[back])
            if ratio < minimum:
                problems.append(
                    f"{theme}: --color-{fore} on --color-{back} is "
                    f"{ratio:.2f}:1, needs {minimum}:1"
                )
    return problems


def has_size(text):
    """True when the text holds a length that is not zero."""
    return any(float(n) != 0 for n in SIZE_LITERAL.findall(text))


def declaration_kinds(prop, value):
    """Return the kinds of hard-coded values in one declaration."""
    plain = re.sub(r"var\([^)]*\)", "", value)
    kinds = []
    if COLOR_LITERAL.search(value):
        kinds.append("color")
    if "radius" in prop and has_size(plain):
        kinds.append("radius")
    if prop in ("box-shadow", "text-shadow") and has_size(plain):
        kinds.append("shadow")
    if prop in ("font-family", "font-size") and (
        prop == "font-family" and plain.strip() or has_size(plain)
    ):
        kinds.append("font")
    if prop.startswith(("transition", "animation")) and TIME_LITERAL.search(
        plain
    ):
        kinds.append("time")
    if SPACE_PROPERTY.fullmatch(prop) and has_size(plain):
        kinds.append("space")
    return kinds


def count_literals(css):
    """Count the hard-coded values of a style sheet, by kind."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    counts = Counter()
    for prop, value in DECLARATION.findall(css):
        counts.update(declaration_kinds(prop, value))
    return counts


def literal_problems(counts_by_file, baseline):
    """Compare the counts with the baseline: it may only go down to zero."""
    problems = []
    for path in sorted(set(counts_by_file) | set(baseline)):
        found, allowed = counts_by_file.get(path, {}), baseline.get(path, {})
        for kind in sorted(set(found) | set(allowed)):
            have, may = found.get(kind, 0), allowed.get(kind, 0)
            if have > may:
                problems.append(
                    f"{path}: {have} hard-coded {kind} value(s), {may} allowed; "
                    f"use the tokens of {THEME_CSS_PATH}"
                )
            elif have < may:
                problems.append(
                    f"{path}: {kind} baseline is {may}, {have} left; "
                    "lower it with check_theme.py --update"
                )
    return problems

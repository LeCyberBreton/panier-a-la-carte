"""Check the visual theme: contrast of the tokens, no hard-coded values.

Screens written before the theme are listed in theme_baseline.json with their
current counts. The counts can only go down; the file is emptied when the
screens use the tokens only. --update rewrites the baseline from the sources.
"""

import argparse
import json
import sys
from pathlib import Path

from theme_pairs import THEME_PATHS, theme_css
from theme_rules import (
    BASELINE_PATH,
    contrast_problems,
    count_literals,
    literal_problems,
)

ROOT = Path(__file__).resolve().parent.parent


def style_counts():
    """Return {path: counts} for the style sheets other than the tokens."""
    found = {}
    for path in sorted((ROOT / "src").rglob("*.css")):
        name = path.relative_to(ROOT).as_posix()
        if name in THEME_PATHS:
            continue
        counts = count_literals(path.read_text(encoding="utf-8"))
        if counts:
            found[name] = dict(sorted(counts.items()))
    return found


def read_baseline():
    path = ROOT / BASELINE_PATH
    return (
        json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
    )


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--update", action="store_true", help="rewrite the baseline"
    )
    args = parser.parse_args(argv)
    counts = style_counts()
    if args.update:
        text = json.dumps(counts, indent=2, sort_keys=True) + "\n"
        (ROOT / BASELINE_PATH).write_text(text, encoding="utf-8")
        print(f"{BASELINE_PATH} updated")
        return 0
    css = theme_css(ROOT)
    problems = contrast_problems(css) + literal_problems(
        counts, read_baseline()
    )
    for problem in problems:
        print(problem)
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())

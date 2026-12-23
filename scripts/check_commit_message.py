"""Block commit messages with co-authors, tool traces or personal data.

--raw checks a text that Git did not prepare, such as the description of a
pull request: lines starting with "#" are then content, not Git comments.
"""

import argparse
import re
import sys
from pathlib import Path

from check_privacy import load_private_terms
from privacy_rules import scan_line

MESSAGE_RULES = {
    "co-author line": re.compile(r"^\s*co-authored-by\s*:", re.I),
    "tool signature": re.compile(r"\bgenerated (with|by)\b", re.I),
    "session link": re.compile(
        r"(https?://\S*session|^\s*[\w-]*session[\w-]*\s*:\s*https?://)", re.I
    ),
}
SCISSORS = "# ------------------------ >8 ------------------------"


def check_message(message, private_terms=(), raw=False):
    """Return (line, rule) findings for a commit message."""
    findings = []
    body = message if raw else message.split(SCISSORS)[0]
    for number, line in enumerate(body.splitlines(), start=1):
        if line.startswith("#") and not raw:
            continue
        rules = [n for n, r in MESSAGE_RULES.items() if r.search(line)]
        rules += scan_line(line, private_terms)
        findings += [(number, rule) for rule in rules]
    return findings


def main():
    """Check the given message file and return the exit code."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("path", type=Path)
    parser.add_argument("--raw", action="store_true")
    options = parser.parse_args()
    message = options.path.read_text(encoding="utf-8")
    findings = check_message(message, load_private_terms(), options.raw)
    for line, rule in findings:
        print(f"message line {line}: {rule}", file=sys.stderr)
    return 1 if findings else 0


if __name__ == "__main__":
    sys.exit(main())

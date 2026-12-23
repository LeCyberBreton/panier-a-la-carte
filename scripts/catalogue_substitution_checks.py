"""Checks of the substitutions: replacements of one ingredient by another."""

from catalogue_checks import problem
from catalogue_rules import ROLES
from catalogue_text import is_positive


def check_substitution(row, ids):
    """Return the problems of one substitution row."""
    found = []
    for column in ("from", "to"):
        if row[column] not in ids:
            found.append(problem("substitutions", row, f"unknown {column}"))
    if row["from"] == row["to"]:
        found.append(problem("substitutions", row, "replaces itself"))
    if not is_positive(row["ratio"]):
        found.append(problem("substitutions", row, "ratio must be > 0"))
    if row["role"] not in ROLES:
        found.append(problem("substitutions", row, f"role {row['role']!r}"))
    # A note is written in both languages, or in none (LNG-02).
    if bool(row["note_fr"]) != bool(row["note_en"]):
        found.append(problem("substitutions", row, "note in both languages"))
    return found


def check_substitutions(data):
    """Check every substitution, and that no pair is given twice."""
    ids = {row["id"] for row in data.ingredients}
    found, seen = [], set()
    for row in data.substitutions:
        found += check_substitution(row, ids)
        pair = (row["from"], row["to"])
        if pair in seen:
            found.append(problem("substitutions", row, "pair given twice"))
        seen.add(pair)
    return found

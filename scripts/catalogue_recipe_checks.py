"""Checks of the recipes of the project (2.7, recettes de départ)."""

import re

from catalogue_recipes import FIELDS
from catalogue_rules import (
    EQUIPMENT,
    MEALS,
    RECIPE_RESERVED,
    SEASONS,
    SUBGROUPS,
)

LANGUAGES = ("fr", "en")
SLUG = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


def is_whole(value, low=0):
    """Tell whether a value is a whole number from `low`."""
    return (
        isinstance(value, int) and not isinstance(value, bool) and value >= low
    )


def is_codes(value, codes, empty=False):
    """Tell whether a value is a list of known codes, each once."""
    return (
        isinstance(value, list)
        and (empty or len(value) > 0)
        and len(set(value)) == len(value)
        and all(code in codes for code in value)
    )


def is_texts(value):
    """Tell whether a value holds a text, or a list of them, per language."""
    if not isinstance(value, dict) or set(value) != set(LANGUAGES):
        return False
    return all(
        (isinstance(text, str) and text.strip())
        or (
            isinstance(text, list)
            and text
            and all(isinstance(s, str) and s.strip() for s in text)
        )
        for text in value.values()
    )


def line_problems(line, ingredients):
    """Return what is wrong in a line of ingredients."""
    if not isinstance(line, dict) or set(line) != {
        "ingredient",
        "quantity",
        "optional",
    }:
        return ["line: ingredient, quantity, optional"]
    found = []
    if line["ingredient"] not in ingredients:
        found.append(f"unknown ingredient {line['ingredient']!r}")
    quantity = line["quantity"]
    if (
        isinstance(quantity, bool)
        or not isinstance(quantity, (int, float))
        or quantity <= 0
    ):
        found.append(f"{line['ingredient']}: quantity above 0")
    if not isinstance(line["optional"], bool):
        found.append(f"{line['ingredient']}: optional is true or false")
    return found


def field_problems(recipe):
    """Return the fields of a recipe that break its rules."""
    steps = recipe["steps"]
    rules = {
        "title": is_texts(recipe["title"])
        and all(isinstance(t, str) for t in recipe["title"].values()),
        "servings": is_whole(recipe["servings"], 1),
        "meals": is_codes(recipe["meals"], MEALS),
        "prepMinutes": is_whole(recipe["prepMinutes"]),
        "cookMinutes": is_whole(recipe["cookMinutes"]),
        "restMinutes": recipe["restMinutes"] is None
        or is_whole(recipe["restMinutes"]),
        "steps": is_texts(steps)
        and all(isinstance(s, list) for s in steps.values())
        and len(steps["fr"]) == len(steps["en"]),
        "portable": isinstance(recipe["portable"], bool),
        "equipment": is_codes(recipe["equipment"], EQUIPMENT, empty=True),
        "seasons": is_codes(recipe["seasons"], SEASONS),
        "cost": recipe["cost"] in (None, 1, 2, 3),
        "lowIn": is_codes(recipe["lowIn"], SUBGROUPS, empty=True),
    }
    return [name for name, ok in rules.items() if not ok]


def recipe_problems(name, recipe, ingredients):
    """Return every problem of one recipe file."""
    if not isinstance(recipe, dict):
        return [f"{name}: not a JSON object"]
    if set(recipe) != set(FIELDS):
        return [f"{name}: fields must be {', '.join(FIELDS)}"]
    found = []
    rid = recipe["id"]
    if (
        not isinstance(rid, str)
        or not SLUG.match(rid)
        or rid in RECIPE_RESERVED
    ):
        found.append(f"{name}: id in lower case, words joined by -")
    elif name != f"{rid}.json":
        found.append(f"{name}: the file is named after the id")
    found += [
        f"{name}: {field} is not valid" for field in field_problems(recipe)
    ]
    lines = recipe["lines"]
    if not isinstance(lines, list) or not lines:
        return found + [f"{name}: at least one line"]
    for line in lines:
        found += [f"{name}: {p}" for p in line_problems(line, ingredients)]
    used = [line.get("ingredient") for line in lines if isinstance(line, dict)]
    if len(set(used)) != len(used):
        found.append(f"{name}: an ingredient is given twice")
    if recipe["main"] not in used:
        found.append(f"{name}: the main food is one of the lines")
    return found


def check_recipes(data):
    """Check every recipe of the project, and that no id is used twice."""
    ingredients = {row["id"] for row in data.ingredients}
    found = []
    ids = set()
    for name, recipe in data.recipes:
        found += recipe_problems(name, recipe, ingredients)
        rid = recipe.get("id") if isinstance(recipe, dict) else None
        if rid in ids or rid in data.retired:
            found.append(f"{name}: id already used")
        ids.add(rid)
    return found

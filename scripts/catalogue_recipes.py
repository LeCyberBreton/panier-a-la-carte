"""The recipes of the project: one JSON file per recipe in catalog/recipes.

Each file holds a recipe in French and in English. The build adds, to each
line, the unit its ingredient is counted in.
"""

import json

from catalogue_rules import RECIPES_DIR

FIELDS = (
    "id",
    "title",
    "servings",
    "meals",
    "prepMinutes",
    "cookMinutes",
    "restMinutes",
    "lines",
    "steps",
    "portable",
    "equipment",
    "main",
    "seasons",
    "cost",
    "lowIn",
)


def read_recipes(directory=RECIPES_DIR):
    """Return (file name, content or None when unreadable) of each recipe."""
    if not directory.exists():
        return []
    found = []
    for path in sorted(directory.glob("*.json")):
        try:
            found.append((path.name, json.loads(path.read_text("utf-8"))))
        except ValueError:  # UnicodeDecodeError is one too
            found.append((path.name, None))
    return found


def recipe_of(recipe, units):
    """Return a recipe as the application reads it."""
    return {
        "id": recipe["id"],
        "title": recipe["title"],
        "servings": recipe["servings"],
        "meals": recipe["meals"],
        "prepMinutes": recipe["prepMinutes"],
        "cookMinutes": recipe["cookMinutes"],
        "restMinutes": recipe["restMinutes"],
        "lines": [
            {
                "ingredientId": line["ingredient"],
                "quantity": line["quantity"],
                "unit": units[line["ingredient"]],
                "optional": line["optional"],
            }
            for line in recipe["lines"]
        ],
        "steps": recipe["steps"],
        "portable": recipe["portable"],
        "equipment": recipe["equipment"],
        "mainIngredientId": recipe["main"],
        "seasons": recipe["seasons"],
        "cost": recipe["cost"],
        "lowIn": recipe["lowIn"],
    }


def build_recipes(data):
    """Return the recipes, in the order of their identifiers."""
    units = {row["id"]: row["unit"] for row in data.ingredients}
    recipes = [content for _name, content in data.recipes]
    return [
        recipe_of(recipe, units)
        for recipe in sorted(recipes, key=lambda r: r["id"])
    ]

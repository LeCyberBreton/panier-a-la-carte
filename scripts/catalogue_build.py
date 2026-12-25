"""Turn the checked source files into the JSON that the application embeds."""

import json

from catalogue_files import FILES
from catalogue_nutrition import nutrition_of
from catalogue_reader import split_list
from catalogue_recipes import build_recipes
from catalogue_rules import (
    NO_ALLERGEN,
    SEASONS,
    SUBGROUPS,
    UNKNOWN_ALLERGENS,
)
from catalogue_shop_units import shop_unit_of
from catalogue_text import to_number
from catalogue_values import thresholds_of, value_of


def optional_number(text):
    """Return a number, or None when the cell is empty."""
    return to_number(text) if text else None


def allergens_of(cell):
    """Return None when not filled in, [] when none, else the list."""
    if cell == UNKNOWN_ALLERGENS:
        return None
    return [] if cell == NO_ALLERGEN else split_list(cell)


def confidence_of(limits, sources_by_id):
    """Return the confidence of an ingredient from its sub-group limits."""
    if len(limits) < len(SUBGROUPS):
        return "unevaluated"
    kinds = {limit["confidence"] for limit in limits.values()}
    return "estimated" if "estimated" in kinds else "sourced"


def course_of(row):
    """Return how an ingredient is served after the dish, or None.

    A food without a season is offered all year.
    """
    return row and {
        "kind": row["course"],
        "types": split_list(row["cheese_types"]),
        "seasons": split_list(row["seasons"]) or list(SEASONS),
    }


def ingredient_of(row, own, fat, sources, course=None, shop_unit=None):
    """Return one ingredient as the application reads it.

    `own` holds the threshold of each sub-group that has one.
    """
    return {
        "id": row["id"],
        "names": {"fr": row["name_fr"], "en": row["name_en"]},
        "synonyms": {
            "fr": split_list(row["synonyms_fr"]),
            "en": split_list(row["synonyms_en"]),
        },
        "aisle": row["aisle"],
        "unit": row["unit"],
        "state": row["state"],
        "pieceWeightG": optional_number(row["piece_weight_g"]),
        "densityGPerMl": optional_number(row["density_g_per_ml"]),
        "allergens": allergens_of(row["allergens"]),
        "diets": split_list(row["diets"]),
        "foodGroup": row["food_group"],
        "course": course_of(course),
        "shop": shop_unit_of(shop_unit),
        "saturatedFat": fat
        and value_of(fat, sources, gPer100g=to_number(fat["g_per_100g"])),
        "thresholds": {g: own[g] for g in SUBGROUPS if g in own},
        "confidence": confidence_of(own, sources),
    }


def substitution_of(row):
    """Return one substitution as the application reads it."""
    note = {"fr": row["note_fr"], "en": row["note_en"]}
    return {
        "from": row["from"],
        "to": row["to"],
        "ratio": to_number(row["ratio"]),
        "role": row["role"],
        "note": note if row["note_fr"] else None,
    }


def build_catalogue(data):
    """Return the catalogue as a dict, ordered so that it never changes."""
    sources = {row["id"]: row for row in data.sources}
    fat = {row["ingredient"]: row for row in data.saturated_fat}
    courses = {row["ingredient"]: row for row in data.courses}
    shop_units = {row["ingredient"]: row for row in data.shop_units}
    explained = []
    ingredients = [
        ingredient_of(
            row,
            thresholds_of(row, data, sources, explained),
            fat.get(row["id"]),
            sources,
            courses.get(row["id"]),
            shop_units.get(row["id"]),
        )
        for row in sorted(data.ingredients, key=lambda r: r["id"])
    ]
    columns = FILES["sources"][1]
    cited = [
        {key: row[key] for key in columns}
        for row in sorted([*data.sources, *explained], key=lambda r: r["id"])
    ]
    return {
        "version": data.version,
        "sources": cited,
        "ingredients": ingredients,
        "substitutions": [
            substitution_of(row)
            for row in sorted(
                data.substitutions, key=lambda r: (r["from"], r["to"])
            )
        ],
        "recipes": build_recipes(data),
        "nutrition": nutrition_of(),
    }


def catalogue_text(data):
    """Return the text of the JSON file: the same sources, the same text."""
    dump = json.dumps(build_catalogue(data), indent=2, ensure_ascii=False)
    return dump + "\n"

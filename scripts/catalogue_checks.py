"""Checks of the catalogue files that describe ingredients and sources."""

from catalogue_files import FILES
from catalogue_nutrition import FOOD_GROUPS
from catalogue_reader import split_list
from catalogue_rules import (
    AISLES,
    ALLERGENS,
    DIETS,
    NO_ALLERGEN,
    SOURCE_KINDS,
    UNITS,
    UNKNOWN_ALLERGENS,
)
from catalogue_text import is_identifier, is_iso_date, is_positive


def problem(table, row, message):
    """Return a problem found on a row, with where to find it."""
    return f"{FILES[table][0]}:{row['line']}: {message}"


def check_files(data):
    """Check that every file is there, with the expected columns."""
    problems = [f"{name}: file is missing" for name in data.missing]
    for table, header in data.headers.items():
        expected = list(FILES[table][1])
        if header != expected:
            problems.append(
                f"{FILES[table][0]}: columns must be {', '.join(expected)}"
            )
    return problems


def check_allergens(row):
    """Return the problems of an allergens cell."""
    cell = row["allergens"]
    if cell in (NO_ALLERGEN, UNKNOWN_ALLERGENS):
        return []
    unknown = [item for item in split_list(cell) if item not in ALLERGENS]
    if not cell or unknown:
        return [
            problem(
                "ingredients",
                row,
                "allergens must be none, "
                "unknown or a list of the 14 allergens",
            )
        ]
    return []


def check_measures(row):
    """Return the problems of the unit, weight and density of an ingredient."""
    found = []
    if row["unit"] not in UNITS:
        found.append(problem("ingredients", row, f"unit {row['unit']!r}"))
    for column in ("piece_weight_g", "density_g_per_ml"):
        if row[column] and not is_positive(row[column]):
            found.append(problem("ingredients", row, f"{column} must be > 0"))
    return found


def check_ingredient(row, data):
    """Return the problems of one ingredient row."""
    found = check_measures(row) + check_allergens(row)
    if not is_identifier(row["id"]):
        found.append(problem("ingredients", row, "id must be kebab-case"))
    if row["id"] in data.retired:
        found.append(
            problem("ingredients", row, "id was retired: never reuse")
        )
    if row["aisle"] not in AISLES:
        found.append(problem("ingredients", row, f"aisle {row['aisle']!r}"))
    for name in ("name_fr", "name_en"):
        if not row[name]:
            found.append(problem("ingredients", row, f"{name} is empty"))
    unknown_diets = set(split_list(row["diets"])) - set(DIETS)
    if unknown_diets:
        found.append(problem("ingredients", row, f"diets {unknown_diets}"))
    if row["food_group"] not in FOOD_GROUPS:
        found.append(problem("ingredients", row, "food_group unknown"))
    if row["extra"]:
        found.append(problem("ingredients", row, "too many cells"))
    return found


def check_ingredients(data):
    """Check every ingredient, and that identifiers are unique."""
    found, seen = [], set()
    for row in data.ingredients:
        found += check_ingredient(row, data)
        if row["id"] in seen:
            found.append(problem("ingredients", row, "duplicate id"))
        seen.add(row["id"])
    return found


def check_sources(data):
    """Check that every source is identified, described and dated."""
    found, seen = [], set()
    for row in data.sources:
        if not is_identifier(row["id"]) or row["id"] in seen:
            found.append(problem("sources", row, "id is invalid or duplicate"))
        seen.add(row["id"])
        if row["kind"] not in SOURCE_KINDS:
            found.append(problem("sources", row, f"kind {row['kind']!r}"))
        if not row["citation"] or not row["licence"]:
            found.append(
                problem("sources", row, "citation and licence needed")
            )
        if not is_iso_date(row["retrieved"]):
            found.append(problem("sources", row, "retrieved must be a date"))
    return found

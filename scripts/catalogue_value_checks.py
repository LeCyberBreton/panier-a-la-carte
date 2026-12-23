"""Checks of the catalogue files that hold a value and where it comes from."""

from catalogue_checks import problem
from catalogue_rules import NO_LIMIT, SUBGROUPS
from catalogue_text import is_iso_date, is_number

# A quantity in pieces or millilitres is only comparable once converted.
CONVERSION = {"piece": "piece_weight_g", "ml": "density_g_per_ml"}


def check_reference(table, row, ingredients, sources):
    """Return the problems of the ingredient, source and date of a value."""
    found = []
    ingredient = ingredients.get(row["ingredient"])
    if ingredient is None:
        found.append(problem(table, row, "unknown ingredient"))
    else:
        column = CONVERSION.get(ingredient["unit"])
        if column and not ingredient[column]:
            found.append(problem(table, row, f"the ingredient needs {column}"))
    if row["source"] not in sources:
        found.append(problem(table, row, "source is missing or unknown"))
    if not is_iso_date(row["date"]):
        found.append(problem(table, row, "date must be AAAA-MM-JJ"))
    return found


def check_fodmap(data):
    """Check the limit of each sub-group: a number from zero, or "none"."""
    ingredients = {row["id"]: row for row in data.ingredients}
    sources = {row["id"] for row in data.sources}
    found, seen = [], set()
    for row in data.fodmap:
        found += check_reference("fodmap", row, ingredients, sources)
        if row["subgroup"] not in SUBGROUPS:
            found.append(
                problem("fodmap", row, f"sub-group {row['subgroup']!r}")
            )
        if row["limit_g"] != NO_LIMIT and not is_number(row["limit_g"]):
            found.append(problem("fodmap", row, "limit_g: number or none"))
        key = (row["ingredient"], row["subgroup"])
        if key in seen:
            found.append(problem("fodmap", row, "value given twice"))
        seen.add(key)
    return found


def check_saturated_fat(data):
    """Check the saturated fats per 100 g: a number from zero."""
    ingredients = {row["id"]: row for row in data.ingredients}
    sources = {row["id"] for row in data.sources}
    found, seen = [], set()
    for row in data.saturated_fat:
        found += check_reference("saturated_fat", row, ingredients, sources)
        if not is_number(row["g_per_100g"]) or float(row["g_per_100g"]) > 100:
            found.append(problem("saturated_fat", row, "g_per_100g: 0 to 100"))
        if row["ingredient"] in seen:
            found.append(problem("saturated_fat", row, "value given twice"))
        seen.add(row["ingredient"])
    return found

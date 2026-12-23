"""Checks of the contents per 100 g and of the per-serve cutoffs (3.12)."""

from catalogue_checks import problem
from catalogue_limits import cutoff_for
from catalogue_rules import (
    ANY_CATEGORY,
    CATEGORIES,
    STATES,
    SUBGROUPS,
    UNSPECIFIED,
)
from catalogue_text import is_number, is_positive
from catalogue_value_checks import check_reference


def check_description(row):
    """Return the problems of the state, category and Ciqual code."""
    found = []
    if row["state"] not in STATES:
        found.append(problem("ingredients", row, f"state {row['state']!r}"))
    if row["category"] not in CATEGORIES:
        found.append(
            problem("ingredients", row, f"category {row['category']!r}")
        )
    if row["ciqual_code"] and not row["ciqual_code"].isdigit():
        found.append(problem("ingredients", row, "ciqual_code: digits"))
    return found


def check_content_row(row, ingredient, data):
    """Return the problems of one content, beyond its references."""
    found = []
    if row["subgroup"] not in SUBGROUPS:
        found.append(problem("content", row, f"sub-group {row['subgroup']!r}"))
    if not is_number(row["g_per_100g"]) or float(row["g_per_100g"]) > 100:
        found.append(problem("content", row, "g_per_100g: 0 to 100"))
    if row["state"] not in (*STATES, UNSPECIFIED):
        found.append(problem("content", row, f"state {row['state']!r}"))
    elif ingredient and row["state"] not in (ingredient["state"], UNSPECIFIED):
        found.append(problem("content", row, "state differs: never used"))
    if ingredient and not cutoff_for(
        data.cutoffs, row["subgroup"], ingredient["category"]
    ):
        found.append(problem("content", row, "no cutoff for this food"))
    return found


def check_content(data):
    """Check each content: known food, state, source measured, no twin."""
    ingredients = {row["id"]: row for row in data.ingredients}
    sources = {row["id"]: row for row in data.sources}
    given = {(row["ingredient"], row["subgroup"]) for row in data.fodmap}
    found, seen = [], set()
    for row in data.content:
        found += check_reference("content", row, ingredients, sources)
        ingredient = ingredients.get(row["ingredient"])
        found += check_content_row(row, ingredient, data)
        source = sources.get(row["source"])
        if source and source["kind"] == "estimate":
            found.append(problem("content", row, "an estimate is no content"))
        if (row["ingredient"], row["subgroup"]) in given:
            found.append(problem("content", row, "a limit is also given"))
        key = (row["ingredient"], row["subgroup"], row["source"])
        if key in seen:
            found.append(problem("content", row, "value given twice"))
        seen.add(key)
    return found


def check_cutoffs(data):
    """Check each cutoff: a known sub-group and category, above zero."""
    sources = {row["id"] for row in data.sources}
    found, seen = [], set()
    for row in data.cutoffs:
        if row["subgroup"] not in SUBGROUPS:
            found.append(
                problem("cutoffs", row, f"sub-group {row['subgroup']!r}")
            )
        if row["category"] not in (*CATEGORIES, ANY_CATEGORY):
            found.append(
                problem("cutoffs", row, f"category {row['category']!r}")
            )
        if not is_positive(row["cutoff_g"]):
            found.append(problem("cutoffs", row, "cutoff_g must be > 0"))
        if row["source"] not in sources:
            found.append(
                problem("cutoffs", row, "source is missing or unknown")
            )
        key = (row["subgroup"], row["category"])
        if key in seen:
            found.append(problem("cutoffs", row, "cutoff given twice"))
        seen.add(key)
    return found


def check_descriptions(data):
    """Check the state, category and Ciqual code of every ingredient."""
    return [
        found for row in data.ingredients for found in check_description(row)
    ]

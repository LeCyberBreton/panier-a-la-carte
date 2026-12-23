"""The sub-groups a recipe of the project is declared low in (R10), checked
against the contents of the catalogue (3.12).

For each sub-group declared, the quantity of each ingredient in a serving
must stay within the limit computed for that ingredient, when a content is
known. Without a content, the declaration rests on its author, as the
application says next to the labels.
"""

from decimal import Decimal, InvalidOperation

from catalogue_limits import cutoff_for, fits, limit_g
from catalogue_recipe_checks import recipe_problems


def grams(line, ingredient):
    """Return the weight of a line in grams, or None when unknown."""
    weight = {
        "g": "1",
        "ml": ingredient["density_g_per_ml"],
        "piece": ingredient["piece_weight_g"],
    }.get(ingredient["unit"])
    if not weight:
        return None
    return Decimal(str(line["quantity"])) * Decimal(weight)


def limit_of(ingredient, subgroup, data):
    """Return the limit of an ingredient for a sub-group, or None."""
    rows = [
        row
        for row in data.content
        if row["ingredient"] == ingredient["id"]
        and row["subgroup"] == subgroup
        and fits(row, ingredient)
    ]
    cutoff = cutoff_for(data.cutoffs, subgroup, ingredient["category"])
    if not rows or cutoff is None:
        return None
    try:
        highest = max(rows, key=lambda row: Decimal(row["g_per_100g"]))
        return limit_g(cutoff["cutoff_g"], highest["g_per_100g"])
    except InvalidOperation:  # reported by the checks of the contents
        return None


def excess(name, recipe, ingredients, data):
    """Return the lines of a recipe above a limit it is declared low in."""
    found = []
    for line in recipe["lines"]:
        ingredient = ingredients[line["ingredient"]]
        weight = grams(line, ingredient)
        if weight is None:
            continue
        serving = weight / recipe["servings"]
        for subgroup in recipe["lowIn"]:
            limit = limit_of(ingredient, subgroup, data)
            if limit is not None and serving > Decimal(str(limit)):
                found.append(
                    f"{name}: {ingredient['id']} is above its {subgroup} "
                    f"limit ({serving:.1f} g a serving, limit {limit} g)"
                )
    return found


def check_low_in(data):
    """Return the declared sub-groups that the contents contradict."""
    ingredients = {row["id"]: row for row in data.ingredients}
    found = []
    for name, recipe in data.recipes:
        if not recipe_problems(name, recipe, set(ingredients)):
            found += excess(name, recipe, ingredients, data)
    return found

"""Whether the recipes of the project make a balanced week possible (R11).

A week is composed as the menus will be (lot 5): 7 breakfasts, a recipe at
most 4 times (S12); 14 lunches and dinners, a recipe at most once. Fish and
pulses come first, then the recipes that bring the most vegetables and whole
grains, within the limits of meat. When the week misses a guideline, more
recipes are needed.
"""

from catalogue_nutrition import FOOD_GROUPS, GUIDELINES
from catalogue_recipe_checks import recipe_problems
from catalogue_recipe_fodmap import grams

MAINS = ("lunch", "dinner")
BREAKFASTS = 7
BREAKFAST_REPEATS = 4
SLOTS = 14
FIRST = (("oilyFish", 1), ("fish", 2), ("legumes", 2))


def brings(recipe, ingredients):
    """Return what a serving brings: portions, or grams for meat."""
    weights = {}
    for line in recipe["lines"]:
        ingredient = ingredients[line["ingredient"]]
        weight = grams(line, ingredient)
        if weight is not None:
            group = ingredient["food_group"]
            weights[group] = (
                weights.get(group, 0) + weight / recipe["servings"]
            )
    found = {}
    for group, weight in weights.items():
        portion, counts = FOOD_GROUPS[group]
        for guideline in counts:
            amount = weight / portion if portion else weight
            found[guideline] = found.get(guideline, 0) + amount
    return {guideline: int(amount) for guideline, amount in found.items()}


def fits(week, extra):
    """Tell whether a recipe keeps the week within the limits of meat."""
    return all(
        sum(b.get(g["id"], 0) for b in [*week, extra]) <= g["maxG"]
        for g in GUIDELINES
        if "maxG" in g
    )


def pick_mains(mains):
    """Return the lunches and dinners of a week, as what each brings."""
    week, left = [], dict(mains)
    for guideline, wanted in FIRST:
        for name in sorted(
            left, key=lambda n: (-left[n].get(guideline, 0), n)
        ):
            have = sum(b.get(guideline, 0) for b in week)
            if (
                have < wanted
                and left[name].get(guideline)
                and fits(week, left[name])
            ):
                week.append(left.pop(name))

    def score(name):
        b = left[name]
        return (-(b.get("vegetables", 0) + b.get("wholegrain", 0)), name)

    for name in sorted(left, key=score):
        if len(week) < SLOTS and fits(week, left[name]):
            week.append(left[name])
    return week


def pick_breakfasts(breakfasts):
    """Return the breakfasts of a week, as what each brings."""
    ranked = sorted(
        breakfasts,
        key=lambda n: (-breakfasts[n].get("wholegrain", 0), n),
    )
    week = [breakfasts[n] for n in ranked for _ in range(BREAKFAST_REPEATS)]
    return week[:BREAKFASTS]


def check_week(data):
    """Return the guidelines that no week of the project recipes meets."""
    ingredients = {row["id"]: row for row in data.ingredients}
    valid = [
        (name, recipe)
        for name, recipe in data.recipes
        if not recipe_problems(name, recipe, set(ingredients))
    ]
    if not valid:
        return []
    each = {r["id"]: brings(r, ingredients) for _n, r in valid}
    mains = {
        r["id"]: each[r["id"]]
        for _n, r in valid
        if set(r["meals"]) & set(MAINS)
    }
    breakfasts = {
        r["id"]: each[r["id"]] for _n, r in valid if "breakfast" in r["meals"]
    }
    week = pick_mains(mains)
    days = pick_breakfasts(breakfasts)
    missing = []
    if len(week) < SLOTS or len(days) < BREAKFASTS:
        missing.append(
            f"{len(week)} of {SLOTS} lunches and dinners, "
            f"{len(days)} of {BREAKFASTS} breakfasts"
        )
    for guideline in GUIDELINES:
        if guideline["by"] != "recipes" or "min" not in guideline:
            continue
        total = sum(b.get(guideline["id"], 0) for b in [*week, *days])
        if total < guideline["min"]:
            missing.append(f"{guideline['id']} {total} of {guideline['min']}")
    if not missing:
        return []
    return ["recipes: no balanced week, add recipes: " + "; ".join(missing)]

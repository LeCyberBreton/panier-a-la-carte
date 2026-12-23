"""The mix of the recipes of the project, as the owner asked (07/12/2026).

At least a third are vegetarian (no meat, no fish), at least 80 % hold no
product of industry ("processed" in the diets of an ingredient), and at least
70 % are designed low in fructans (08/12/2026): the sub-groups a recipe is
designed low in are in its "lowIn".
"""

from catalogue_reader import split_list


def check_mix(data):
    """Return a problem when the recipes break the mix asked for."""
    recipes = [r for _name, r in data.recipes if isinstance(r, dict)]
    if not recipes:
        return []
    diets = {
        row["id"]: set(split_list(row["diets"])) for row in data.ingredients
    }

    def holds(recipe, wanted):
        lines = recipe.get("lines") or []
        return any(
            diets.get(line.get("ingredient"), set()) & wanted
            for line in lines
            if isinstance(line, dict)
        )

    found = []
    meaty = sum(holds(r, {"meat", "fish"}) for r in recipes)
    if (len(recipes) - meaty) * 3 < len(recipes):
        found.append("recipes: at least a third must be vegetarian")
    processed = sum(holds(r, {"processed"}) for r in recipes)
    if processed * 5 > len(recipes):
        found.append("recipes: at most 20 % may hold an industrial product")
    low = sum("fructans" in (r.get("lowIn") or []) for r in recipes)
    if low * 10 < len(recipes) * 7:
        found.append("recipes: at least 70 % must be low in fructans")
    return found

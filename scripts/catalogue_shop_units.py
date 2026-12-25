"""How a food is counted in a shop: an onion, a bunch, a pot (CRS-17)."""

from catalogue_checks import problem
from catalogue_text import is_positive, to_number
from catalogue_value_checks import check_reference

NAMES = ("one_fr", "many_fr", "one_en", "many_en")


def shop_unit_of(row):
    """Return the weight and the names of what is sold, or None."""
    return row and {
        "weightG": to_number(row["weight_g"]),
        "names": {
            "fr": [row["one_fr"], row["many_fr"]],
            "en": [row["one_en"], row["many_en"]],
        },
    }


def check_shop_units(data):
    """Check the usual weight and the names of each food sold by the piece."""
    ingredients = {row["id"]: row for row in data.ingredients}
    sources = {row["id"] for row in data.sources}
    found, seen = [], set()
    for row in data.shop_units:
        found += check_reference("shop_units", row, ingredients, sources)
        ingredient = ingredients.get(row["ingredient"])
        if ingredient and ingredient["unit"] != "g":
            found.append(problem("shop_units", row, "unit must be g"))
        if not is_positive(row["weight_g"]):
            found.append(problem("shop_units", row, "weight_g must be > 0"))
        if not all(row[name] for name in NAMES):
            found.append(problem("shop_units", row, "a name is empty"))
        if not row["measure"]:
            found.append(problem("shop_units", row, "measure is empty"))
        if row["ingredient"] in seen:
            found.append(problem("shop_units", row, "food given twice"))
        seen.add(row["ingredient"])
    return found

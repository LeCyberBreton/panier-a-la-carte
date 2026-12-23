"""Food groups and the weekly guidelines for adults (R11).

The guidelines are those of Santé publique France (2019): fish twice a week,
one of them oily; pulses at least twice; whole grains every day; meat other
than poultry 500 g at most, cured meat 150 g at most; two dairy products, five
fruit and vegetables and a handful of nuts a day. Portions: 80 g of fruit or
vegetables, 150 ml of milk, 125 g of yoghurt, 30 g of cheese. Project
choices, where the guidelines give no figure: 100 g of fish, 30 g of dry
whole grains, 15 g of nuts, and 40 g of canned pulses, a portion kept low in
FODMAP; one portion of vegetables in each lunch and dinner.
"""

NUTRITION_SOURCE = "spf-2019"

# Group: the portion in grams (None: counted in grams, or not at all), and
# the guidelines it counts for.
FOOD_GROUPS = {
    "vegetables": (80, ("vegetables", "fruitVegetables")),
    "fruit": (80, ("fruitVegetables",)),
    "legumes": (40, ("legumes",)),
    "wholegrain": (30, ("wholegrain",)),
    "starch": (None, ()),
    "milk": (150, ("dairy",)),
    "yoghurt": (125, ("dairy",)),
    "cheese": (30, ("dairy",)),
    "leanFish": (100, ("fish",)),
    "oilyFish": (100, ("fish", "oilyFish")),
    "poultry": (None, ()),
    "redMeat": (None, ("redMeat",)),
    "processedMeat": (None, ("processedMeat",)),
    "eggs": (None, ()),
    "plantProtein": (None, ()),
    "nuts": (15, ("nuts",)),
    "plantOil": (None, ()),
    "otherFat": (None, ()),
    "sweet": (None, ()),
    "seasoning": (None, ()),
    "drink": (None, ()),
    "other": (None, ()),
}

# A week: a minimum of portions, or a maximum in grams. "recipes": the
# recipes of the project must make it reachable; "complements": the menus
# add fruit, dairy products and nuts (lot 5).
GUIDELINES = (
    {"id": "vegetables", "min": 14, "by": "recipes"},
    {"id": "legumes", "min": 2, "by": "recipes"},
    {"id": "wholegrain", "min": 7, "by": "recipes"},
    {"id": "fish", "min": 2, "by": "recipes"},
    {"id": "oilyFish", "min": 1, "by": "recipes"},
    {"id": "redMeat", "maxG": 500, "by": "recipes"},
    {"id": "processedMeat", "maxG": 150, "by": "recipes"},
    {"id": "dairy", "min": 14, "by": "complements"},
    {"id": "fruitVegetables", "min": 35, "by": "complements"},
    {"id": "nuts", "min": 7, "by": "complements"},
)


def nutrition_of():
    """Return the food groups and guidelines as the application reads them."""
    return {
        "source": NUTRITION_SOURCE,
        "groups": {
            group: {"portionG": portion, "counts": list(counts)}
            for group, (portion, counts) in FOOD_GROUPS.items()
        },
        "guidelines": [dict(guideline) for guideline in GUIDELINES],
    }

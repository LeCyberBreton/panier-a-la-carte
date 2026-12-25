"""What the catalogue source files may hold (specification 2.6)."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOG_DIR = ROOT / "catalog"
OUTPUT = ROOT / "src" / "data" / "catalogue" / "catalogue.json"
RECIPES_DIR = CATALOG_DIR / "recipes"
REBUILD_HINT = "run: python scripts/build_catalogue.py"

UNITS = ("g", "ml", "piece")
# The same codes and order as src/domain/shopping/aisles.js.
AISLES = (
    "vegetables",
    "bakery",
    "meatFish",
    "chilled",
    "frozen",
    "savoury",
    "sweet",
    "drinks",
    "hygiene",
    "household",
    "other",
)
SUBGROUPS = ("fructose", "lactose", "sorbitol", "mannitol", "fructans", "gos")
# The 14 allergens that the European Union requires to declare.
ALLERGENS = (
    "gluten",
    "crustaceans",
    "eggs",
    "fish",
    "peanuts",
    "soy",
    "milk",
    "nuts",
    "celery",
    "mustard",
    "sesame",
    "sulphites",
    "lupin",
    "molluscs",
)
# "processed": a product of industry, so that a recipe can say it has none.
DIETS = ("meat", "fish", "animal", "pork", "alcohol", "processed")
# The codes of a recipe, the same as src/domain/recipes/recipeRules.js.
MEALS = ("breakfast", "lunch", "snack", "dinner")
SEASONS = ("spring", "summer", "autumn", "winter")
EQUIPMENT = (
    "oven",
    "microwave",
    "processor",
    "pressureCooker",
    "breadMachine",
)
# Words of the address that cannot name a recipe (src/app/route.js).
RECIPE_RESERVED = ("new", "import", "assistant", "backup")
# What a replacement does in a dish (SUB-02). The same codes as
# src/domain/substitutions/roles.js.
ROLES = (
    "aromatic",
    "binder",
    "starch",
    "fat",
    "sweetener",
    "dairy",
    "protein",
    "other",
)
# The kind of source decides the confidence: an estimate is not "sourced".
SOURCE_KINDS = {
    "publication": "sourced",
    "table": "sourced",
    "estimate": "estimated",
}

# The state of an ingredient as the catalogue describes it; a content measured
# in another state is never used for it (3.12). A source may not say.
STATES = ("raw", "cooked", "canned", "dry", "as-sold")
UNSPECIFIED = "unspecified"
# The categories of the per-serve cutoffs; "any" holds for every food.
CATEGORIES = ("grains", "other")
ANY_CATEGORY = "any"

# In an allergens cell: no allergen at all, or not filled in.
NO_ALLERGEN = "none"
UNKNOWN_ALLERGENS = "unknown"
# In a limit cell: the sub-group is absent, so any quantity is fine.
NO_LIMIT = "none"
LIST_SEPARATOR = "|"

# File name and columns of each source file, in this order.
FILES = {
    "ingredients": (
        "ingredients.csv",
        (
            "id",
            "aisle",
            "unit",
            "piece_weight_g",
            "density_g_per_ml",
            "allergens",
            "diets",
            "name_fr",
            "name_en",
            "synonyms_fr",
            "synonyms_en",
            "state",
            "category",
            "ciqual_code",
            "food_group",
        ),
    ),
    "sources": (
        "sources.csv",
        ("id", "kind", "citation", "licence", "link", "retrieved"),
    ),
    "fodmap": (
        "fodmap.csv",
        ("ingredient", "subgroup", "limit_g", "source", "date"),
    ),
    "content": (
        "content.csv",
        (
            "ingredient",
            "subgroup",
            "g_per_100g",
            "state",
            "source",
            "date",
            "note",
        ),
    ),
    "cutoffs": (
        "cutoffs.csv",
        ("subgroup", "category", "cutoff_g", "source"),
    ),
    "saturated_fat": (
        "saturated-fat.csv",
        ("ingredient", "g_per_100g", "source", "date"),
    ),
    "courses": (
        "courses.csv",
        ("ingredient", "course", "cheese_types", "seasons"),
    ),
    "substitutions": (
        "substitutions.csv",
        ("from", "to", "ratio", "role", "note_fr", "note_en"),
    ),
}

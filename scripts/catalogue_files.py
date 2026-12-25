"""The source files of the catalogue (specification 3.10)."""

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
    "shop_units": (
        "shop-units.csv",
        (
            "ingredient",
            "weight_g",
            "one_fr",
            "many_fr",
            "one_en",
            "many_en",
            "source",
            "date",
            "measure",
        ),
    ),
}

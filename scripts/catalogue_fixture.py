"""A small invented catalogue, written to a folder, for the tests."""

import csv
import json
from pathlib import Path

from catalogue_files import FILES

INGREDIENT = {
    "id": "test-leaf",
    "aisle": "vegetables",
    "unit": "g",
    "piece_weight_g": "",
    "density_g_per_ml": "",
    "allergens": "none",
    "diets": "",
    "name_fr": "feuille d'essai",
    "name_en": "test leaf",
    "synonyms_fr": "",
    "synonyms_en": "",
    "state": "raw",
    "category": "other",
    "ciqual_code": "",
    "food_group": "vegetables",
}
OTHER = {
    **INGREDIENT,
    "id": "test-stem",
    "name_fr": "tige d'essai",
    "name_en": "test stem",
}
SUBSTITUTION = {
    "from": "test-leaf",
    "to": "test-stem",
    "ratio": "0.5",
    "role": "aromatic",
    "note_fr": "Ciselée",
    "note_en": "Chopped",
}
SOURCE = {
    "id": "test-paper",
    "kind": "publication",
    "citation": "An invented paper",
    "licence": "citation only",
    "link": "",
    "retrieved": "2026-01-02",
}
GUESS = {**SOURCE, "id": "test-guess", "kind": "estimate"}
FAT = {
    "ingredient": "test-leaf",
    "g_per_100g": "0.5",
    "source": "test-paper",
    "date": "2026-01-03",
}


def limit(subgroup, value="12", source="test-paper"):
    """Return the limit row of one sub-group of the test ingredient."""
    return {
        "ingredient": "test-leaf",
        "subgroup": subgroup,
        "limit_g": value,
        "source": source,
        "date": "2026-01-03",
    }


CUTOFF = {
    "subgroup": "fructans",
    "category": "other",
    "cutoff_g": "0.20",
    "source": "test-paper",
}


def content(value="2", state="raw", source="test-paper", subgroup="fructans"):
    """Return a content per 100 g of the test ingredient."""
    return {
        "ingredient": "test-leaf",
        "subgroup": subgroup,
        "g_per_100g": value,
        "state": state,
        "source": source,
        "date": "2026-01-04",
        "note": "",
    }


def write_table(directory, name, rows):
    """Write the rows of a table with the columns of its file."""
    file_name, columns = FILES[name]
    with open(directory / file_name, "w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, columns, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def write_catalogue(
    directory,
    ingredients=(INGREDIENT,),
    sources=(SOURCE, GUESS),
    fodmap=(),
    contents=(),
    cutoffs=(),
    recipes=(),
    fat=(),
    substitutions=(),
    courses=(),
    shop_units=(),
    retired="",
):
    """Write a whole catalogue folder; each table can be replaced."""
    directory = Path(directory)
    write_table(directory, "ingredients", ingredients)
    write_table(directory, "sources", sources)
    write_table(directory, "fodmap", fodmap)
    write_table(directory, "content", contents)
    write_table(directory, "cutoffs", cutoffs)
    for recipe in recipes:
        folder = Path(directory) / "recipes"
        folder.mkdir(exist_ok=True)
        (folder / f"{recipe['id']}.json").write_text(
            json.dumps(recipe), "utf-8"
        )
    write_table(directory, "saturated_fat", fat)
    write_table(directory, "substitutions", substitutions)
    write_table(directory, "courses", courses)
    write_table(directory, "shop_units", shop_units)
    (directory / "VERSION").write_text("1.2.3\n", encoding="utf-8")
    (directory / "retired-ids.txt").write_text(retired, encoding="utf-8")

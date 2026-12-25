"""Check the catalogue source files and that the embedded JSON is current.

Without argument: check the folder `catalog/` and `catalogue.json`.
Messages never print more than a file, a line and what is wrong.
"""

import sys

from catalogue_build import catalogue_text
from catalogue_checks import check_files, check_ingredients, check_sources
from catalogue_content_checks import (
    check_content,
    check_cutoffs,
    check_descriptions,
)
from catalogue_course_checks import check_courses
from catalogue_reader import read_catalogue
from catalogue_recipe_checks import check_recipes
from catalogue_recipe_fodmap import check_low_in
from catalogue_recipe_mix import check_mix
from catalogue_recipe_week import check_week
from catalogue_rules import OUTPUT, REBUILD_HINT
from catalogue_shop_units import check_shop_units
from catalogue_substitution_checks import check_substitutions
from catalogue_value_checks import check_fodmap, check_saturated_fat


def check_version(data):
    """Return a problem when the catalogue has no version to show."""
    return [] if data.version else ["VERSION: write the catalogue version"]


def check_output(data):
    """Return a problem when the JSON is missing or no longer matches."""
    if not OUTPUT.exists():
        return [f"{OUTPUT.name}: missing; {REBUILD_HINT}"]
    if OUTPUT.read_text(encoding="utf-8") != catalogue_text(data):
        return [f"{OUTPUT.name}: out of date; {REBUILD_HINT}"]
    return []


def check_catalogue(data, with_output=True):
    """Return every problem of the catalogue; the JSON is checked last."""
    found = check_files(data)
    if found:
        return found
    found = (
        check_version(data)
        + check_ingredients(data)
        + check_descriptions(data)
        + check_sources(data)
        + check_fodmap(data)
        + check_content(data)
        + check_cutoffs(data)
        + check_saturated_fat(data)
        + check_courses(data)
        + check_shop_units(data)
        + check_substitutions(data)
        + check_recipes(data)
        + check_mix(data)
        + check_low_in(data)
        + check_week(data)
    )
    return found or (check_output(data) if with_output else [])


def main():
    """Print the problems and return the exit code."""
    problems = check_catalogue(read_catalogue())
    for line in problems:
        print(line)
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())

"""Checks of the foods served after the dish: cheeses and desserts (MEN-34)."""

from catalogue_checks import problem
from catalogue_reader import split_list
from catalogue_rules import SEASONS

# What a food can be after the dish of a lunch or a dinner (MEN-34), and the
# types of a cheese, the same as src/domain/ingredients/courses.js.
COURSES = ("cheese", "dessert")
CHEESE_TYPES = ("soft", "hard", "blue", "cow", "goat", "sheep")


def check_course(row, ingredient):
    """Return the problems of one food served after the dish."""
    found = []
    types = split_list(row["cheese_types"])
    if row["course"] not in COURSES:
        found.append(problem("courses", row, f"course {row['course']!r}"))
    if set(types) - set(CHEESE_TYPES):
        found.append(problem("courses", row, "cheese_types unknown"))
    if (row["course"] == "cheese") != bool(types):
        found.append(problem("courses", row, "cheese_types: for a cheese"))
    if set(split_list(row["seasons"])) - set(SEASONS):
        found.append(problem("courses", row, "seasons unknown"))
    if ingredient is None:
        found.append(problem("courses", row, "unknown ingredient"))
    elif row["course"] == "cheese" and ingredient["food_group"] != "cheese":
        found.append(problem("courses", row, "food_group is not cheese"))
    return found


def check_courses(data):
    """Check each food served after the dish, given once."""
    ingredients = {row["id"]: row for row in data.ingredients}
    found, seen = [], set()
    for row in data.courses:
        found += check_course(row, ingredients.get(row["ingredient"]))
        if row["ingredient"] in seen:
            found.append(problem("courses", row, "food given twice"))
        seen.add(row["ingredient"])
    return found

"""Limits computed from a content per 100 g and a cutoff per serve (3.12).

limit (g) = cutoff per serve x 100 / content per 100 g, rounded down to
0.1 g. When several contents fit the ingredient, the highest is kept: it
gives the smallest limit. A content of zero means the sub-group is absent.
"""

from decimal import ROUND_FLOOR, Decimal

from catalogue_rules import ANY_CATEGORY, UNSPECIFIED
from catalogue_text import to_number

WHAT = {
    "fructose": "fructose in excess of glucose",
    "lactose": "lactose",
    "sorbitol": "sorbitol",
    "mannitol": "mannitol",
    "fructans": "oligosaccharides",
    "gos": "oligosaccharides",
}
FOODS = {
    "grains": "grain products, legumes, nuts and seeds",
    "other": "vegetables, fruit and other foods",
    ANY_CATEGORY: "any food",
}
ALONE = {
    "fructans": " The cutoff holds for fructans and GOS together; "
    "only fructans are counted here.",
    "gos": " The cutoff holds for fructans and GOS together; "
    "only GOS are counted here.",
}


def cutoff_for(cutoffs, subgroup, category):
    """Return the cutoff of a sub-group for a category of food, or None."""
    for wanted in (category, ANY_CATEGORY):
        for row in cutoffs:
            if row["subgroup"] == subgroup and row["category"] == wanted:
                return row
    return None


def fits(row, ingredient):
    """Tell whether a content was measured in the state of the ingredient."""
    return row["state"] in (ingredient["state"], UNSPECIFIED)


def limit_g(cutoff, content):
    """Return the limit in grams, or None when the content is zero."""
    if Decimal(content) == 0:
        return None
    exact = Decimal(cutoff) * 100 / Decimal(content)
    rounded = exact.quantize(Decimal("0.1"), rounding=ROUND_FLOOR)
    return to_number(str(rounded))


def found(row, sources):
    """Return a content with where it was read."""
    where = sources[row["source"]]["citation"].rstrip(".")
    note = f"; {row['note']}" if row["note"] else ""
    return f"{row['g_per_100g']} g per 100 g ({where}{note})"


def citation_of(subgroup, cutoff, rows, sources):
    """Return how a limit was computed, with every content found."""
    text = (
        f"Computed: the cutoff per serve for {WHAT[subgroup]} "
        f"({cutoff['cutoff_g']} g, {FOODS[cutoff['category']]}; "
        f"{sources[cutoff['source']]['citation'].rstrip('.')}) divided by "
        f"the highest content found, {found(rows[0], sources)}."
    )
    if len(rows) > 1:
        others = "; ".join(found(row, sources) for row in rows[1:])
        text += f" Also found: {others}. The higher content is kept."
    return text + ALONE.get(subgroup, "")


def computed(ingredient, subgroup, cutoff, rows, sources):
    """Return the threshold of a sub-group and the source that explains it."""
    kept = rows[0]
    origin = sources[kept["source"]]
    source = {
        "id": f"computed-{ingredient['id']}-{subgroup}",
        "kind": "estimate",
        "citation": citation_of(subgroup, cutoff, rows, sources),
        "licence": origin["licence"],
        "link": origin["link"],
        "retrieved": origin["retrieved"],
    }
    limit = limit_g(cutoff["cutoff_g"], kept["g_per_100g"])
    value = {"free": True} if limit is None else {"limitG": limit}
    threshold = {
        **value,
        "source": source["id"],
        "date": kept["date"],
        "confidence": "estimated",
    }
    return threshold, source


def computed_limits(ingredient, contents, cutoffs, sources):
    """Return {sub-group: (threshold, source)} computed for an ingredient."""
    result = {}
    for subgroup in sorted({row["subgroup"] for row in contents}):
        rows = [
            row
            for row in contents
            if row["subgroup"] == subgroup and fits(row, ingredient)
        ]
        cutoff = cutoff_for(cutoffs, subgroup, ingredient["category"])
        if not rows or cutoff is None:
            continue
        rows.sort(key=lambda r: (-Decimal(r["g_per_100g"]), r["source"]))
        result[subgroup] = computed(
            ingredient, subgroup, cutoff, rows, sources
        )
    return result

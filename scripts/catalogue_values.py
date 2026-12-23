"""The values of an ingredient: where each comes from and how far to trust it."""

from catalogue_limits import computed_limits
from catalogue_rules import NO_LIMIT, SOURCE_KINDS
from catalogue_text import to_number


def value_of(row, sources, **fields):
    """Return a value with where it comes from and how far to trust it."""
    kind = sources[row["source"]]["kind"]
    return {
        **fields,
        "source": row["source"],
        "date": row["date"],
        "confidence": SOURCE_KINDS[kind],
    }


def limit_of(row, sources):
    """Return the limit of a sub-group: a quantity, or "free"."""
    if row["limit_g"] == NO_LIMIT:
        return value_of(row, sources, free=True)
    return value_of(row, sources, limitG=to_number(row["limit_g"]))


def thresholds_of(row, data, sources, explained):
    """Return the thresholds of an ingredient: given, then computed.

    The sources that explain a computed threshold are added to `explained`.
    """
    own = {
        r["subgroup"]: limit_of(r, sources)
        for r in data.fodmap
        if r["ingredient"] == row["id"]
    }
    contents = [r for r in data.content if r["ingredient"] == row["id"]]
    found = computed_limits(row, contents, data.cutoffs, sources)
    for subgroup, (threshold, source) in found.items():
        own.setdefault(subgroup, threshold)
        explained.append(source)
    return own

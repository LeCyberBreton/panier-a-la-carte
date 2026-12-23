"""Allowed licences, for shipped dependencies and for tools."""

import re

# "BSD" alone is how some Python packages name their BSD licence.
SHIPPED = frozenset(
    {"MIT", "BSD", "BSD-2-Clause", "BSD-3-Clause", "ISC", "Apache-2.0", "0BSD"}
)
TOOLS = SHIPPED | {
    "MPL-2.0",
    "LGPL-3.0",
    "LGPL-3.0-only",
    "LGPL-3.0-or-later",
    "BlueOak-1.0.0",
    "CC0-1.0",
    "CC-BY-4.0",
    "PSF-2.0",
}


def is_allowed(expression, allowed):
    """Tell whether a licence expression fits the allowed licences."""
    if not expression:
        return False
    parts = re.sub(r"[()]", " ", expression)
    if " OR " in parts and " AND " in parts:
        # Reading mixed expressions needs a person: refuse them.
        return False
    if " OR " in parts:
        return any(part.strip() in allowed for part in parts.split(" OR "))
    return all(part.strip() in allowed for part in parts.split(" AND "))

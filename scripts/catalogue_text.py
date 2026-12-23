"""Small readers shared by the catalogue checks and the build."""

import datetime
import re

NUMBER = re.compile(r"\d+(\.\d+)?")
IDENTIFIER = re.compile(r"[a-z0-9]+(-[a-z0-9]+)*")
DATE = re.compile(r"\d{4}-\d{2}-\d{2}")


def is_number(text):
    """Tell whether a text is a number with a point, zero or more."""
    return NUMBER.fullmatch(text) is not None


def is_positive(text):
    """Tell whether a text is a number above zero."""
    return is_number(text) and float(text) > 0


def is_identifier(text):
    """Tell whether a text is a stable identifier in kebab-case."""
    return IDENTIFIER.fullmatch(text) is not None


def is_iso_date(text):
    """Tell whether a text is a real date written AAAA-MM-JJ."""
    if not DATE.fullmatch(text):
        return False
    try:
        datetime.date.fromisoformat(text)
    except ValueError:
        return False
    return True


def to_number(text):
    """Return a number read from a text: an integer when it is one."""
    value = float(text)
    return int(value) if value == int(value) else value

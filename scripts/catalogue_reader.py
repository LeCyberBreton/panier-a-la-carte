"""Read the catalogue source files: UTF-8 CSV with one header line."""

import csv
from types import SimpleNamespace

from catalogue_files import FILES
from catalogue_recipes import read_recipes
from catalogue_rules import CATALOG_DIR, LIST_SEPARATOR


def split_list(cell):
    """Return the items of a cell that holds several, separated by "|"."""
    return [
        item.strip() for item in cell.split(LIST_SEPARATOR) if item.strip()
    ]


def read_table(path):
    """Return (header, rows) of a CSV file.

    A row is a dict of stripped texts, plus "line": its line in the file.
    """
    with open(path, encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        rows = []
        for raw in reader:
            row = {
                key: (value or "").strip()
                for key, value in raw.items()
                if key is not None
            }
            row["line"] = reader.line_num
            # Cells past the header have no name: keep the fact, not the text.
            row["extra"] = None in raw
            rows.append(row)
        return reader.fieldnames or [], rows


def read_lines(path):
    """Return the lines of a text file that are not empty or comments."""
    if not path.exists():
        return []
    lines = path.read_text(encoding="utf-8").splitlines()
    stripped = (line.strip() for line in lines)
    return [line for line in stripped if line and not line.startswith("#")]


def read_catalogue(directory=CATALOG_DIR):
    """Read every source file of the catalogue folder.

    Returns a namespace with, for each table, its rows (`ingredients`...),
    the header found (`headers`), the missing files (`missing`), the
    catalogue `version`, the `retired` identifiers, and the `recipes` of
    the project as (file name, content).
    """
    data = SimpleNamespace(headers={}, missing=[])
    for name, (file_name, _columns) in FILES.items():
        path = directory / file_name
        if not path.exists():
            data.missing.append(file_name)
            setattr(data, name, [])
            continue
        data.headers[name], rows = read_table(path)
        setattr(data, name, rows)
    versions = read_lines(directory / "VERSION")
    data.version = versions[0] if versions else ""
    data.retired = set(read_lines(directory / "retired-ids.txt"))
    data.recipes = read_recipes(directory / "recipes")
    return data

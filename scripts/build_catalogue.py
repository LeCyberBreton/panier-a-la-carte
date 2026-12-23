"""Write the JSON that the application embeds, from the files of `catalog/`.

Stops without writing when a source file has a problem.
"""

import sys

from catalogue_build import catalogue_text
from catalogue_reader import read_catalogue
from catalogue_rules import OUTPUT
from check_catalogue import check_catalogue


def main():
    """Build the catalogue and return the exit code."""
    data = read_catalogue()
    problems = check_catalogue(data, with_output=False)
    for line in problems:
        print(line)
    if problems:
        return 1
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(catalogue_text(data), encoding="utf-8", newline="\n")
    print(f"{OUTPUT.name}: {len(data.ingredients)} ingredients")
    return 0


if __name__ == "__main__":
    sys.exit(main())

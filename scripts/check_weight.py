"""Check that the first download stays under 2 MB (NF-05).

Run after "npm run build". The whole build folder is counted, without
compression: this is an upper bound of what a first visit downloads.
"""

import sys
from pathlib import Path

BUDGET = 2_000_000


def weight_of(folder):
    """Return the total size in bytes of the files under a folder."""
    return sum(
        f.stat().st_size for f in Path(folder).rglob("*") if f.is_file()
    )


def problems_for(total, budget=BUDGET):
    """Return the list of problems for a build of this size."""
    if total <= budget:
        return []
    return [f"The build weighs {total} bytes; the budget is {budget}."]


def main():
    folder = Path(sys.argv[1] if len(sys.argv) > 1 else "dist")
    if not folder.is_dir():
        print(f"{folder} does not exist: build first.")
        return 1
    total = weight_of(folder)
    problems = problems_for(total)
    for problem in problems:
        print(problem)
    if not problems:
        print(f"First download: {total} bytes, under {BUDGET}.")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())

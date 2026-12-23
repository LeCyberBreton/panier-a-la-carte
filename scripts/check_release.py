"""Check a version tag before it is put into production.

The tag must be vMAJOR.MINOR.PATCH, equal to the version of package.json, have
an entry in CHANGELOG.md (LIV-01), and point at a commit of the main branch.
"""

import json
import re
import subprocess
import sys
from pathlib import Path

TAG = re.compile(r"v(\d+\.\d+\.\d+)")


def problems_for(tag, package_version, changelog, on_main):
    """Return what forbids releasing the tag."""
    match = TAG.fullmatch(tag)
    if not match:
        return [f"{tag} is not of the form vMAJOR.MINOR.PATCH"]
    version = match.group(1)
    problems = []
    if version != package_version:
        problems.append(
            f"package.json says {package_version}, the tag {version}"
        )
    heading = re.compile(
        rf"^## \[?{re.escape(version)}\]?(\s|$)", re.MULTILINE
    )
    if not heading.search(changelog):
        problems.append(f"CHANGELOG.md has no entry for {version}")
    if not on_main:
        problems.append("the tag does not point at a commit of main")
    return problems


def is_on_main(tag):
    """Tell whether the tagged commit is part of origin/main."""
    result = subprocess.run(
        [
            "git",
            "merge-base",
            "--is-ancestor",
            f"{tag}^{{commit}}",
            "origin/main",
        ],
        capture_output=True,
        check=False,
    )
    return result.returncode == 0


def main(tag):
    """Check the tag and return the process exit code."""
    package = json.loads(Path("package.json").read_text(encoding="utf-8"))
    changelog = Path("CHANGELOG.md").read_text(encoding="utf-8")
    problems = problems_for(
        tag, package["version"], changelog, is_on_main(tag)
    )
    for problem in problems:
        print(f"release: {problem}", file=sys.stderr)
    print(f"Release check: {len(problems)} problem(s).")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))

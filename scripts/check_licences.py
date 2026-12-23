"""Check the licences of the npm and Python dependencies.

Run with "uv run" so that the Python tools of the project are visible.
"""

import json
import sys
from importlib.metadata import distributions
from pathlib import Path

from licence_rules import SHIPPED, TOOLS, is_allowed

# npm lists these as development packages, but their code ends up in the
# service worker that users receive.
SHIPPED_PREFIX = "workbox-"
BUILD_ONLY = {"workbox-build"}


def npm_dependencies(lock):
    """Yield (name, version, licence, is_shipped) from an npm lock file."""
    for path, info in lock["packages"].items():
        if not path:
            continue
        name = path.split("node_modules/")[-1]
        bundled = name.startswith(SHIPPED_PREFIX) and name not in BUILD_ONLY
        shipped = bundled or not info.get("dev", False)
        yield name, info.get("version"), info.get("license"), shipped


def python_licence(metadata):
    """Return the licence declared by the metadata of a Python package."""
    declared = metadata.get("License-Expression")
    if declared:
        return declared
    lines = (metadata.get("License") or "").strip().splitlines()
    if lines:
        return lines[0].strip()
    classifiers = [
        value.split(" :: ")[-1]
        for value in metadata.get_all("Classifier") or []
        if value.startswith("License ::")
    ]
    return {"MIT License": "MIT", "BSD License": "BSD"}.get(
        " / ".join(classifiers)
    )


def python_dependencies():
    """Yield the installed Python packages, which are all tools."""
    for package in distributions():
        licence = python_licence(package.metadata)
        yield package.metadata["Name"], package.version, licence, False


def refused(dependencies):
    """Return a problem for each dependency whose licence is refused."""
    return [
        f"{name} {version}: {licence or 'no licence'}"
        f" ({'shipped' if shipped else 'tool'})"
        for name, version, licence, shipped in dependencies
        if not is_allowed(licence, SHIPPED if shipped else TOOLS)
    ]


def main():
    """Run the check and return the process exit code."""
    lock = json.loads(Path("package-lock.json").read_text(encoding="utf-8"))
    found = [*npm_dependencies(lock), *python_dependencies()]
    problems = refused(found)
    for problem in problems:
        print(problem, file=sys.stderr)
    print(f"{len(found)} licences checked, {len(problems)} problem(s).")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())

"""Block commits that contain personal data or secrets.

Without argument: check the staged files, the branch and the identity.
--all: check every tracked file (for continuous integration).
--paths P...: check files or folders on disk, tracked or not.

Matched values are never printed, so that logs stay safe to share.
"""

import argparse
import re
import subprocess
import sys
from pathlib import Path

from identity_rules import is_publishable
from privacy_rules import OWNER, scan_file, scan_line

TERMS_SETTING = "privacy.termsFile"


def git(*args, check=True):
    """Run a Git command and return its raw output."""
    result = subprocess.run(["git", *args], capture_output=True, check=check)
    return result.stdout


def load_private_terms():
    """Read the private terms file, which lives outside the repository."""
    setting = git("config", "--path", "--get", TERMS_SETTING, check=False)
    location = setting.decode().strip()
    if not location:
        return []
    # A configured but missing file must fail rather than skip the check.
    lines = Path(location).read_text(encoding="utf-8-sig").splitlines()
    return [line.strip() for line in lines if line.strip()]


def indexed_files(every_file):
    """Yield (path, content) as recorded in the Git index."""
    if every_file:
        listing = git("ls-files", "-z")
    else:
        listing = git(
            "diff", "--cached", "--name-only", "-z", "--diff-filter=ACMRT"
        )
    for path in filter(None, listing.decode().split("\0")):
        yield path, git("cat-file", "blob", f":{path}")


def disk_files(targets):
    """Yield (path, content) for files and folders on disk."""
    for target in map(Path, targets):
        if not target.exists():
            raise FileNotFoundError(target)
        found = sorted(target.rglob("*")) if target.is_dir() else [target]
        for path in found:
            if path.is_file() and "__pycache__" not in path.parts:
                yield path.as_posix(), path.read_bytes()


def check_identity():
    """Return the problems found in the author and committer identity."""
    problems = []
    for variable in ("GIT_AUTHOR_IDENT", "GIT_COMMITTER_IDENT"):
        ident = git("var", variable).decode()
        match = re.match(r"(.*) <(.*)> ", ident)
        if not match or not is_publishable(*match.groups()):
            role = variable.split("_")[1].lower()
            problems.append(f"{role}: use {OWNER} and the GitHub address")
    return problems


def check_commit_context(terms):
    """Return the problems of the identity and the branch name."""
    branch = git("branch", "--show-current").decode().strip()
    problems = [f"branch name: {rule}" for rule in scan_line(branch, terms)]
    return problems + check_identity()


def main():
    """Run the checks and return the process exit code."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    scope = parser.add_mutually_exclusive_group()
    scope.add_argument("--all", action="store_true")
    scope.add_argument("--paths", nargs="+")
    options = parser.parse_args()
    terms = load_private_terms()
    problems = []
    if not (options.all or options.paths):
        problems += check_commit_context(terms)
    if options.paths:
        files = disk_files(options.paths)
    else:
        files = indexed_files(options.all)
    count = 0
    for path, content in files:
        count += 1
        for line, rule in scan_file(path, content, terms):
            # A path that holds a private term must not be echoed.
            shown = "(hidden path)" if scan_line(path, terms) else path
            problems.append(f"{shown}:{line}: {rule}")
    for problem in problems:
        print(problem, file=sys.stderr)
    if not terms:
        print("Note: no private terms list configured.", file=sys.stderr)
    print(f"{count} file(s) checked, {len(problems)} problem(s).")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())

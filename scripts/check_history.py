"""Check every commit of a history, for continuous integration.

Checks the identities, the messages, and every version of every file, so
that data added then removed by a later commit is still found.
Usage: check_history.py [REVISION ...] (default: HEAD).
"""

import sys

from check_commit_message import check_message
from check_privacy import git, load_private_terms
from check_push import check_commits
from identity_rules import DEPENDABOT, DEPENDABOT_TRAILERS
from privacy_rules import scan_file, scan_line

SUBMODULE_MODE = "160000"


def parse_raw_log(output):
    """Return the (blob, path) pairs written by "git log --raw -z"."""
    tokens = iter(output.split("\0"))
    versions = set()
    for token in tokens:
        fields = token.lstrip("\n").split(" ")
        if not fields[0].startswith(":"):
            continue
        path = next(tokens)
        mode, blob, status = fields[1], fields[3], fields[4]
        if status != "D" and mode != SUBMODULE_MODE:
            versions.add((blob, path))
    return sorted(versions, key=lambda version: version[::-1])


def check_messages(revisions, terms):
    """Return the problems of the commit messages."""
    listing = git(
        "log", "-z", "--format=%h%x09%an%x09%ae%n%B", *revisions, "--"
    )
    problems = []
    for entry in filter(None, listing.decode().split("\0")):
        header, _, message = entry.partition("\n")
        commit, *author = header.split("\t")
        if tuple(author) == DEPENDABOT:
            # Emptied, not removed, to keep the numbers of the other lines.
            message = "\n".join(
                "" if line in DEPENDABOT_TRAILERS else line
                for line in message.split("\n")
            )
        # Git has already removed its comments from a recorded message.
        for line, rule in check_message(message, terms, raw=True):
            problems.append(f"commit {commit} message line {line}: {rule}")
    return problems


def check_versions(revisions, terms):
    """Return the problems of the file versions found in the history."""
    output = git(
        "log", "--format=", "--raw", "--no-abbrev", "--no-renames", "-z",
        # Also lists what a merge commit itself introduces.
        "--diff-merges=first-parent", *revisions, "--",
    )  # fmt: skip
    problems = []
    for blob, path in parse_raw_log(output.decode()):
        content = git("cat-file", "blob", blob)
        shown = "(hidden path)" if scan_line(path, terms) else path
        for line, rule in scan_file(path, content, terms):
            problems.append(f"{shown}@{blob[:7]}:{line}: {rule}")
    return problems


def main(revisions):
    """Run the checks and return the process exit code."""
    revisions = revisions or ["HEAD"]
    terms = load_private_terms()
    problems = check_commits(revisions)
    problems += check_messages(revisions, terms)
    problems += check_versions(revisions, terms)
    for problem in problems:
        print(problem, file=sys.stderr)
    print(f"History checked, {len(problems)} problem(s).")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))

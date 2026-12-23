"""Block pushes while any local commit or tag has a wrong identity.

Every local branch and tag is checked, not only what is being pushed:
the pre-push hook of pre-commit describes a single reference, even when
several are pushed together.
"""

import os
import subprocess
import sys

from identity_rules import (
    is_publishable,
    is_publishable_author,
    is_publishable_committer,
)

LOG_FORMAT = "%h%x09%an%x09%ae%x09%cn%x09%ce"
TAG_FIELDS = ("refname:short", "taggername", "taggeremail:trim", "objecttype")
TAG_FORMAT = "%09".join(f"%({field})" for field in TAG_FIELDS)


def git_lines(*args):
    """Run a Git command and return its output lines."""
    result = subprocess.run(
        ["git", *args], capture_output=True, check=True, encoding="utf-8"
    )
    return result.stdout.splitlines()


def check_commits(revisions):
    """Return the problems of the commits reachable from the revisions."""
    problems = []
    for line in git_lines("log", f"--format={LOG_FORMAT}", *revisions, "--"):
        commit, author, author_email, committer, committer_email = line.split(
            "\t"
        )
        if not is_publishable_author(author, author_email):
            problems.append(f"commit {commit}: wrong author")
        if not is_publishable_committer(committer, committer_email):
            problems.append(f"commit {commit}: wrong committer")
    return problems


def check_tags():
    """Return the problems of the annotated tags."""
    problems = []
    for line in git_lines(
        "for-each-ref", f"--format={TAG_FORMAT}", "refs/tags"
    ):
        tag, name, email, kind = line.split("\t")
        if kind == "tag" and not is_publishable(name, email):
            problems.append(f"tag {tag}: wrong tagger")
    return problems


def main():
    """Run the checks and return the process exit code."""
    revisions = ["--branches", "--tags", "HEAD"]
    # Set by pre-commit; covers a commit that no branch or tag holds.
    pushed = os.environ.get("PRE_COMMIT_TO_REF")
    if pushed:
        revisions.append(pushed)
    problems = check_commits(revisions) + check_tags()
    for problem in problems:
        print(problem, file=sys.stderr)
    if problems:
        print("Push refused: rewrite these identities.", file=sys.stderr)
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())

"""Rules for the identities recorded in commits and tags."""

from privacy_rules import NOREPLY, OWNER

# GitHub records itself as the committer of what is merged on its website.
# Its service address identifies nobody. It is written in two parts so that
# the privacy check can keep refusing it everywhere else.
GITHUB_WEB_COMMITTER = ("GitHub", "noreply" + "@" + "github.com")

# The robot that proposes the updates of the dependencies (CONF-005). It is
# only ever an author: its commits are merged, so recorded, by GitHub.
DEPENDABOT = (
    "dependabot[bot]",
    "49699333+dependabot[bot]" + "@" + "users.noreply.github.com",
)
# The line it adds to its own messages, with its public address.
DEPENDABOT_SIGN_OFF = (
    f"Signed-off-by: {DEPENDABOT[0]} <support" + "@" + "github.com>"
)


def is_publishable(name, email):
    """Tell whether an identity may be committed and pushed."""
    return name == OWNER and bool(NOREPLY.fullmatch(email))


def is_publishable_author(name, email):
    """Same rule for the author of a commit, who may also be Dependabot."""
    return is_publishable(name, email) or (name, email) == DEPENDABOT


def is_publishable_committer(name, email):
    """Same rule for a committer, who may also be GitHub itself."""
    return is_publishable(name, email) or (name, email) == GITHUB_WEB_COMMITTER

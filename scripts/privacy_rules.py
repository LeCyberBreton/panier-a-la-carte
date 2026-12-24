"""Rules that detect personal data and secrets."""

import re
from pathlib import PurePosixPath

from readme_images import is_readme_image

OWNER = "LeCyberBreton"
NOREPLY = re.compile(rf"(\d+\+)?{OWNER}@users\.noreply\.github\.com")
# The masked address as the documentation writes it: "<id>" stands for the
# number. It is accepted in a text, never as an identity.
PLACEHOLDER = "<id>"
PLACEHOLDER_ADDRESS = f"+{OWNER}@users.noreply.github.com"
FICTIVE_DOMAINS = re.compile(r"(.+\.)?(example\.(com|org|net)|[\w-]+\.test)")
# The lookbehind only lets a match start where a word starts. Without it,
# the search time grows with the square of the length of a long line.
EMAIL = re.compile(r"(?<![\w.+-])[\w.+-]+@((?:[\w-]+\.)+[A-Za-z]{2,})")

TEXT_RULES = {
    "phone number": re.compile(
        r"(?<![\w+])(\+33[ .-]?|0)[1-9]([ .-]?\d{2}){4}(?!\w)"
    ),
    "local user path": re.compile(
        r"([A-Za-z]:[\\/]+Users|/home|/Users|/[a-z]/Users)[\\/]+\w", re.I
    ),
    "private key": re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----"),
    "access token": re.compile(
        r"\b(gh[pousr]_\w{30,}|github_pat_\w{30,}|AKIA[0-9A-Z]{16})"
    ),
    "hard-coded secret": re.compile(
        r"(password|secret|token|api[_-]?key)\w{0,40}[\"']?\s*[:=]\s*"
        r"[\"'][^\"'\s]{12,}[\"']",
        re.I,
    ),
}

FORBIDDEN_NAMES = re.compile(
    r"(\.env(\..*)?|\.dev\.vars(\..*)?|.*\.(pem|key|json\.txt))", re.I
)
PRIVATE_ROOTS = {"private", "exports", "backups"}
EXPORT_MARKERS = (
    re.compile(r'"format"\s*:\s*"fodmap-app"'),
    re.compile(r'"exportedAt"\s*:'),
)


def is_allowed_email(match):
    """Tell whether a matched email address may be published."""
    address, domain = match.group(0), match.group(1)
    if address == PLACEHOLDER_ADDRESS:
        return match.string.endswith(PLACEHOLDER, 0, match.start())
    return bool(
        NOREPLY.fullmatch(address) or FICTIVE_DOMAINS.fullmatch(domain)
    )


def scan_line(line, private_terms=()):
    """Return the names of the rules broken by one line of text."""
    found = [name for name, rule in TEXT_RULES.items() if rule.search(line)]
    if any(not is_allowed_email(m) for m in EMAIL.finditer(line)):
        found.append("email address")
    lowered = line.casefold()
    if any(term.casefold() in lowered for term in private_terms):
        found.append("private term")
    return found


def scan_path(path):
    """Return the names of the rules broken by a repository path."""
    parts = PurePosixPath(path).parts
    broken = []
    if FORBIDDEN_NAMES.fullmatch(parts[-1]):
        broken.append("forbidden file name")
    if len(parts) > 1 and parts[0] in PRIVATE_ROOTS:
        broken.append("private folder")
    return broken


def scan_file(path, content, private_terms=()):
    """Return (line, rule) findings for a file; line 0 means the file."""
    findings = [(0, rule) for rule in scan_path(path)]
    findings += [(0, rule) for rule in scan_line(path, private_terms)]
    if is_readme_image(path, content):
        return findings
    try:
        if b"\0" in content:
            raise ValueError("binary content")
        text = content.decode("utf-8")
    except ValueError:
        return findings + [(0, "unreadable file, cannot be checked")]
    is_data = path.lower().endswith((".json", ".txt"))
    if is_data and all(marker.search(text) for marker in EXPORT_MARKERS):
        findings.append((0, "application export"))
    for number, line in enumerate(text.splitlines(), start=1):
        findings += [(number, r) for r in scan_line(line, private_terms)]
    return findings

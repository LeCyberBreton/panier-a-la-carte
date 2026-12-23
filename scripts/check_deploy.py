"""Check a deployment before it is made and after it is made.

before: refuse a build made for another environment, or whose database schema
        is older than the one that is online (LIV-07).
after:  check that the address serves the build that was just deployed.
Each build holds a version.json file that describes it.
"""

import argparse
import json
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

VERSION_FILE = "version.json"
ATTEMPTS = 6
PAUSE_SECONDS = 5


def read_built(folder):
    """Read the description of the build that is about to be deployed."""
    return json.loads(Path(folder, VERSION_FILE).read_text(encoding="utf-8"))


def fetch_deployed(site, opener=urllib.request.urlopen):
    """Read the description of what is online, or None before a first deploy."""
    if not site.startswith("https://"):
        raise ValueError("the address must start with https://")
    request = urllib.request.Request(
        f"{site.rstrip('/')}/{VERSION_FILE}",
        headers={"User-Agent": "deploy-check"},
    )
    try:
        with opener(request, timeout=20) as response:
            return json.loads(response.read(65536))
    except urllib.error.HTTPError as error:
        if error.code == 404:
            error.close()
            return None
        raise


def problems_before(built, deployed, mode):
    """Return what forbids deploying `built` over `deployed`."""
    problems = []
    if built.get("mode") != mode:
        problems.append(f"the build is for {built.get('mode')}, not {mode}")
    if deployed is None:
        return problems
    if deployed.get("mode") not in (None, mode):
        problems.append(f"the address serves {deployed['mode']}, not {mode}")
    if built["schemaVersion"] < deployed["schemaVersion"]:
        problems.append(
            f"database schema {built['schemaVersion']} is older than the"
            f" online {deployed['schemaVersion']}"
        )
    return problems


def problems_after(built, deployed):
    """Return the differences between what was built and what is online."""
    if deployed is None:
        return ["the address does not serve version.json"]
    return [
        f"{key}: built {built[key]}, online {deployed.get(key)}"
        for key in ("version", "schemaVersion", "mode")
        if deployed.get(key) != built[key]
    ]


def wait_for_deploy(site, built, fetch=None, sleep=None):
    """Poll the address until it serves the built version, or give up."""
    # Resolved here, not in the signature, so that tests can replace them.
    fetch = fetch or fetch_deployed
    sleep = sleep or time.sleep
    problems = []
    for attempt in range(ATTEMPTS):
        try:
            problems = problems_after(built, fetch(site))
        except (urllib.error.URLError, TimeoutError, ValueError) as error:
            problems = [f"the address cannot be read: {type(error).__name__}"]
        if not problems:
            break
        if attempt < ATTEMPTS - 1:
            sleep(PAUSE_SECONDS)
    return problems


def main(arguments=None):
    """Run one check and return the process exit code."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("step", choices=["before", "after"])
    parser.add_argument("--mode", required=True)
    parser.add_argument("--url", required=True)
    parser.add_argument("--dist", default="dist")
    options = parser.parse_args(arguments)
    built = read_built(options.dist)
    if options.step == "before":
        problems = problems_before(
            built, fetch_deployed(options.url), options.mode
        )
    else:
        problems = wait_for_deploy(options.url, built)
    for problem in problems:
        print(f"{options.step}: {problem}", file=sys.stderr)
    print(f"Deployment check {options.step}: {len(problems)} problem(s).")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())

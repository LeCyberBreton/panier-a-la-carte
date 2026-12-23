"""Check the length limits of code files and of specifications.

Without argument: check the tracked files. --paths P...: check files on disk.
JavaScript function lengths are checked by ESLint.
"""

import argparse
import ast
import sys
from pathlib import PurePosixPath

from check_privacy import disk_files, git

CODE_LIMIT = 150
SPEC_LIMIT = 100
FUNCTION_LIMIT = 40
# The checks that come with the project template are kept as they are.
TEMPLATE_FOLDER = "test"
CODE_SUFFIXES = {".py", ".js", ".jsx", ".mjs", ".css", ".sh"}


def line_limit(path):
    """Return the line limit that applies to a path, or None."""
    file = PurePosixPath(path)
    if file.parts[0] == TEMPLATE_FOLDER:
        return None
    if "Specs" in file.parts and file.suffix == ".md":
        return SPEC_LIMIT
    is_test = file.name.startswith("test_") or ".test." in file.name
    if file.suffix in CODE_SUFFIXES and not is_test:
        return CODE_LIMIT
    return None


def long_functions(source):
    """Yield (name, length) for the Python functions over the limit."""
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            length = node.end_lineno - node.lineno + 1
            if length > FUNCTION_LIMIT:
                yield node.name, length


def check_content(path, text):
    """Return the length problems of one file."""
    limit = line_limit(path)
    if limit is None:
        return []
    problems = []
    count = len(text.splitlines())
    if count > limit:
        problems.append(f"{path}: {count} lines, limit {limit}")
    if path.endswith(".py"):
        problems += [
            f"{path}: function {name} has {length} lines,"
            f" limit {FUNCTION_LIMIT}"
            for name, length in long_functions(text)
        ]
    return problems


def tracked_files():
    """Yield (path, content) for the files of the Git index."""
    for path in filter(None, git("ls-files", "-z").decode().split("\0")):
        if line_limit(path) is not None:
            yield path, git("cat-file", "blob", f":{path}")


def main():
    """Run the check and return the process exit code."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--paths", nargs="+")
    options = parser.parse_args()
    files = disk_files(options.paths) if options.paths else tracked_files()
    problems = []
    for path, content in files:
        if line_limit(path) is not None:
            problems += check_content(path, content.decode("utf-8"))
    for problem in problems:
        print(problem, file=sys.stderr)
    print(f"File lengths checked, {len(problems)} problem(s).")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())

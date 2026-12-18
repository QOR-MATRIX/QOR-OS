#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
"""Verifies every QOR OS source file carries an SPDX license identifier.

Some files came from demiurge-chain under Apache-2.0 and keep their own
notices; LICENSES/from-demiurge-chain.txt lists them and they are not checked.
Since the products were set aside (QOR-0030), the only ones left are the Ember
Climb sample that the Store's demonstration tests install, under CARRIED. The
list may name only files that are still there; any other file carries QOR OS's
header.

Usage: python tools/ci/check_headers.py   (exit code 1 lists offenders)
"""

from __future__ import annotations

import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
ROOTS = ["kit", "services", "sim", "prism", "apps", "setup", "platform", "tools", "tests", "store", "input", "audio"]
CARRIED = ("tests/store/fixtures-demo/source/",)
FROM_DEMIURGE = "LICENSES/from-demiurge-chain.txt"
EXTENSIONS = {".cpp", ".h", ".qml", ".frag", ".vert", ".js", ".rep"}
MARKER = "SPDX-License-Identifier:"
HEAD_LINES = 5


def from_demiurge(repo: Path) -> set[str]:
    """The files listed as having come from demiurge-chain."""
    lines = (repo / FROM_DEMIURGE).read_text(encoding="utf-8").splitlines()
    return {line.strip() for line in lines if line.strip() and not line.startswith("#")}


def check(repo: Path) -> tuple[int, list[str], list[str]]:
    """Returns how many files were checked, those without a header, and list entries that are not carried files."""
    listed = from_demiurge(repo)
    missing: list[str] = []
    checked = 0
    for root in ROOTS:
        for path in sorted((repo / root).rglob("*")):
            if path.suffix not in EXTENSIONS or not path.is_file():
                continue
            if path.relative_to(repo).as_posix() in listed:
                continue
            checked += 1
            with path.open(encoding="utf-8") as handle:
                head = [next(handle, "") for _ in range(HEAD_LINES)]
            if not any(MARKER in line for line in head):
                missing.append(path.relative_to(repo).as_posix())
    stale = sorted(entry for entry in listed if not entry.startswith(CARRIED) or not (repo / entry).is_file())
    return checked, missing, stale


def main() -> int:
    checked, missing, stale = check(REPO)
    if missing:
        print(f"Missing '{MARKER}' in the first {HEAD_LINES} lines of:", file=sys.stderr)
        for item in missing:
            print(f"  {item}", file=sys.stderr)
    if stale:
        print(f"{FROM_DEMIURGE} names what is not a carried file:", file=sys.stderr)
        for item in stale:
            print(f"  {item}", file=sys.stderr)
    if missing or stale:
        return 1
    print(f"SPDX headers present in all {checked} source files.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

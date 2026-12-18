#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
"""Has this commit been built and tested everywhere a release needs? build.yml's last job asks this.

A runner being there is not a build having passed, so this says the two apart: which runner each job was
allowed, and what each required step did. Every required step must run and pass; nothing stands down. It
reads what build.yml gives it in its environment, and nothing of the machine.

    release_readiness.py    exit 0 ready, 1 a required step missing or unsuccessful
"""

from __future__ import annotations

import dataclasses
import os
import sys
from collections.abc import Mapping


@dataclasses.dataclass(frozen=True)
class Required:
    name: str
    outcome: str


REQUIRED = (
    Required("Windows: build, mitigations, qmllint, tests", "WINDOWS_JOB"),
    Required("Windows: suites that draw", "WINDOWS_GPU"),
    Required("Linux: build, mitigations, qmllint, tests, sanitizers", "LINUX_JOB"),
    Required("Linux: suites that draw", "LINUX_GPU"),
    Required("Linux: Prism's protocol check", "LINUX_PRISM"),
    # A run in a window or in software proves nothing of Prism driving the displays itself, so a release also needs Prism run
    # on bare metal on a graphics card, strictly (QOR-0005, QOR-0030). No job does that yet: build.yml tells this nothing,
    # and it reads "not run". It took the place of the products' graphics-card run when they were set aside.
    Required("Linux: Prism on bare metal on a graphics card, unrelaxed", "LINUX_PRISM_METAL"),
)


def state_of(item: Required, env: Mapping[str, str]) -> tuple[str, bool]:
    """What became of a required step, and whether this run's policy accepts that state."""
    outcome = env.get(item.outcome, "")
    if outcome == "success":
        return "passed", True
    # Any other word, or none, counts against it.
    if outcome == "failure":
        return "FAILED", False
    if outcome == "cancelled":
        return "not finished: cancelled", False
    return "not run", False


def report(env: Mapping[str, str]) -> tuple[list[str], bool]:
    """The report's lines, and whether every required step ran and passed."""
    lines = [
        "### Release readiness",
        "",
        "A runner being allowed is not a build having passed.",
        "",
        "| Platform | Runner allowed |",
        "|----------|----------------|",
        f"| Windows | {env.get('WINDOWS_RUNNER') or 'not known'} |",
        f"| Linux | {env.get('LINUX_RUNNER') or 'not known'} |",
        "",
        "| Required | What became of it |",
        "|----------|-------------------|",
    ]
    accepted = True
    for item in REQUIRED:
        words, allowed = state_of(item, env)
        lines.append(f"| {item.name} | {words} |")
        accepted = accepted and allowed
    conclusion = "**Ready.**" if accepted else "**Not ready for a release.** A step not run proves nothing."
    lines += ["", conclusion]
    return lines, accepted


def main(env: Mapping[str, str]) -> int:
    lines, accepted = report(env)
    text = "\n".join(lines) + "\n"
    print(text)
    summary = env.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as out:
            out.write(text)
    if not accepted:
        print("::error title=Not ready for a release::A required build or test did not run, or did not pass. See this job's summary.")
    return 0 if accepted else 1


if __name__ == "__main__":
    sys.exit(main(os.environ))

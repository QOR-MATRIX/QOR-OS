# SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
"""tools/ci/release_readiness.py: a commit is ready only when every required step ran and passed."""

import contextlib
import importlib.util
import io
import os
import pathlib
import subprocess
import sys
import tempfile
import unittest

REPOSITORY = pathlib.Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location("release_readiness", REPOSITORY / "tools" / "ci" / "release_readiness.py")
assert SPEC and SPEC.loader
release_readiness = importlib.util.module_from_spec(SPEC)
sys.modules[SPEC.name] = release_readiness  # dataclasses looks its module up there.
SPEC.loader.exec_module(release_readiness)

ALL_PASSED = {
    "WINDOWS_RUNNER": "self-hosted kit",
    "LINUX_RUNNER": "self-hosted kit",
    "WINDOWS_JOB": "success",
    "WINDOWS_GPU": "success",
    "LINUX_JOB": "success",
    "LINUX_GPU": "success",
    "LINUX_PRISM": "success",
    "LINUX_PRISM_METAL": "success",
    "IS_RELEASE": "false",
}
OUTCOMES = [item.outcome for item in release_readiness.REQUIRED]


def run_main(env):
    with contextlib.redirect_stdout(io.StringIO()):
        return release_readiness.main(env)


def ready(env):
    return release_readiness.report(env)[1]


def text(env):
    return "\n".join(release_readiness.report(env)[0])


class ReleaseReadinessTest(unittest.TestCase):
    def test_every_required_step_passed_is_ready(self):
        self.assertTrue(ready(ALL_PASSED))
        self.assertEqual(run_main(ALL_PASSED), 0)

    def test_any_required_step_that_did_not_pass_is_not_ready(self):
        for outcome in OUTCOMES:
            for result in ("skipped", "failure", "cancelled", "", "neutral", "SUCCESS", "true"):
                with self.subTest(outcome=outcome, result=result):
                    self.assertFalse(ready({**ALL_PASSED, outcome: result}))

    def test_a_required_step_with_no_word_at_all_is_not_ready(self):
        for outcome in OUTCOMES:
            with self.subTest(outcome=outcome):
                env = dict(ALL_PASSED)
                del env[outcome]
                self.assertFalse(ready(env))

    def test_nothing_said_is_not_ready(self):
        self.assertFalse(ready({}))
        self.assertEqual(run_main({}), 1)

    def test_runners_paused_and_jobs_skipped_is_not_ready(self):
        # Where things stand while the runners are not isolated: Build's only job that ran is the check for Qt.
        paused = {
            "WINDOWS_RUNNER": "self-hosted kit, paused: not isolated",
            "LINUX_RUNNER": "self-hosted kit, paused: not isolated",
            "WINDOWS_JOB": "skipped",
            "LINUX_JOB": "skipped",
        }
        self.assertFalse(ready(paused))
        self.assertIn("paused: not isolated", text(paused))
        self.assertIn("| Linux: build, mitigations, qmllint, tests, sanitizers | not run |", text(paused))

    def test_a_runner_being_allowed_does_not_make_a_build_pass(self):
        allowed = {"WINDOWS_RUNNER": "self-hosted kit", "LINUX_RUNNER": "self-hosted kit"}
        self.assertFalse(ready(allowed))
        self.assertFalse(ready({**allowed, "WINDOWS_JOB": "failure", "LINUX_JOB": "skipped"}))

    def test_a_failure_and_a_step_not_run_are_said_apart(self):
        env = {**ALL_PASSED, "WINDOWS_JOB": "failure", "LINUX_JOB": "skipped"}
        self.assertIn("| Windows: build, mitigations, qmllint, tests | FAILED |", text(env))
        self.assertIn("| Linux: build, mitigations, qmllint, tests, sanitizers | not run |", text(env))

    def test_nothing_stands_down_outside_a_release(self):
        # The products' suites could once stand down when unchanged; nothing may now (QOR-0030).
        for outcome in OUTCOMES:
            with self.subTest(outcome=outcome):
                self.assertFalse(ready({**ALL_PASSED, outcome: "skipped", "IS_RELEASE": "false"}))
                self.assertNotIn("unchanged by this commit", text({**ALL_PASSED, outcome: "skipped"}))

    def test_prism_on_bare_metal_on_a_graphics_card_is_required(self):
        # What a window or software eases is a pass of nothing it leaves out: a release needs Prism driving the displays.
        without = dict(ALL_PASSED)
        del without["LINUX_PRISM_METAL"]
        self.assertFalse(ready(without))
        self.assertIn("| Linux: Prism on bare metal on a graphics card, unrelaxed | not run |", text(without))

    def test_the_command_and_summary_say_ready_only_when_all_passed(self):
        # Synthetic statuses, private output and an explicit child environment: no actual runner or account is queried.
        env = dict(ALL_PASSED)
        if os.name == "nt":
            env["SystemRoot"] = os.environ["SystemRoot"]
        with tempfile.TemporaryDirectory() as folder:
            summary = pathlib.Path(folder) / "summary.md"
            env["GITHUB_STEP_SUMMARY"] = str(summary)
            command = [sys.executable, "-I", str(REPOSITORY / "tools" / "ci" / "release_readiness.py")]
            for case, expected_status in ((env, 0), ({**env, "LINUX_PRISM_METAL": "skipped"}, 1)):
                with self.subTest(expected_status=expected_status):
                    summary.write_text("", encoding="utf-8")
                    done = subprocess.run(command, env=case, capture_output=True, text=True, timeout=30, check=False)
                    self.assertEqual(done.returncode, expected_status)
                    saved = summary.read_text(encoding="utf-8")
                    self.assertIn(saved, done.stdout)
                    if expected_status == 0:
                        self.assertIn("**Ready.**", saved)
                        self.assertNotIn("::error", done.stdout)
                    else:
                        self.assertIn("**Not ready for a release.**", saved)
                        self.assertIn("::error title=Not ready for a release::", done.stdout)

    def test_the_summary_is_written_and_failure_is_reported(self):
        import tempfile

        with tempfile.TemporaryDirectory() as folder:
            summary = pathlib.Path(folder) / "summary.md"
            self.assertEqual(run_main({"GITHUB_STEP_SUMMARY": str(summary)}), 1)
            self.assertIn("Not ready for a release", summary.read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()

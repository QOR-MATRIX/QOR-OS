# SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
"""Exercise the installed scripts with synthetic accounts, metadata and command results."""
from pathlib import Path
import runpy
import stat
import subprocess
import tempfile
from types import SimpleNamespace
import unittest

SESSION = Path(__file__).resolve().parents[2] / "image/session"
session_home = runpy.run_path(str(SESSION / "prism-session"))["session_home"]
provision = runpy.run_path(str(SESSION / "first-user"))["create_or_resume"]


class Session(unittest.TestCase):
    def setUp(self):
        self.account = SimpleNamespace(pw_name="river", pw_uid=1007, pw_gid=1007, pw_dir="/var/home/river")
        self.env = {"HOME": "/var/home/river", "USER": "river", "XDG_RUNTIME_DIR": "/run/user/1007"}
        self.directories = {key: SimpleNamespace(st_uid=1007, st_mode=stat.S_IFDIR | 0o700)
                            for key in (self.env["HOME"], self.env["XDG_RUNTIME_DIR"])}

    def check(self, uid=1007, effective=1007, group=1007):
        return session_home(uid, effective, group, self.account, self.env, self.directories.__getitem__)

    def test_login_runs_in_account_home_with_private_runtime(self):
        self.assertEqual(self.check(), self.account.pw_dir)

    def test_reject_other_identity_home_or_runtime(self):
        for ids in [(0, 0, 0), (1008, 1008, 1007), (1007, 0, 1007), (1007, 1007, 1008)]:
            with self.subTest(ids=ids), self.assertRaises(ValueError):
                self.check(*ids)
        for key in self.env:
            original = self.env[key]
            self.env[key] = "other"
            with self.subTest(key=key), self.assertRaises(ValueError):
                self.check()
            self.env[key] = original
        runtime = self.directories[self.env["XDG_RUNTIME_DIR"]]
        for owner, mode in [(1008, stat.S_IFDIR | 0o700), (1007, stat.S_IFDIR | 0o755), (1007, stat.S_IFLNK | 0o700)]:
            runtime.st_uid, runtime.st_mode = owner, mode
            with self.assertRaises(ValueError):
                self.check()


class Provision(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.state = Path(directory.name)
        self.accounts = {}
        self.status = "L"
        self.calls = []

    def run_tool(self, args, **kwargs):
        self.calls.append(args)
        user = args[-1]
        if args[0].endswith("useradd"):
            self.accounts[user] = SimpleNamespace(pw_uid=1007, pw_dir=f"/var/home/{user}")
        elif "-S" in args:
            return SimpleNamespace(stdout=f"{user} {self.status} date")
        elif self.status == "L":
            self.status = "P"
        else:
            self.fail("attempted to reset a configured password")

    def create(self, name="river", exists=False, command=None):
        provision(self.state, lambda: name, self.accounts.get, lambda _: exists, command or self.run_tool)

    def test_new_local_user_then_reboot_performs_no_second_mutation(self):
        self.create()
        self.assertEqual(self.status, "P")
        self.assertEqual(self.calls[-1], ["/usr/bin/passwd", "river"])
        self.calls.clear()
        self.create()
        self.assertFalse(self.calls)

    def test_protect_existing_user_home_and_invalid_name(self):
        self.accounts["owner"] = object()
        for name, exists in [("owner", False), ("other", True), ("-admin", False), ("../user", False)]:
            with self.subTest(name=name), self.assertRaises(ValueError):
                self.create(name, exists)
        self.assertFalse(self.calls)

    def test_password_interruption_resumes_owned_account_only(self):
        def fail(args, **kwargs):
            if args == ["/usr/bin/passwd", "river"]:
                raise subprocess.CalledProcessError(1, args)
            return self.run_tool(args, **kwargs)
        with self.assertRaises(subprocess.CalledProcessError):
            self.create(command=fail)
        self.assertFalse((self.state / "complete.json").exists())
        self.accounts["river"].pw_uid = 1011
        with self.assertRaises(ValueError):
            self.create()
        self.accounts["river"].pw_uid = 1007
        self.calls.clear()
        self.create()
        self.assertFalse(any(call[0].endswith("useradd") for call in self.calls))

    def test_interruption_after_password_does_not_offer_password_reset(self):
        self.create()
        (self.state / "complete.json").rename(self.state / "created.json")
        self.calls.clear()
        self.create()
        self.assertEqual(self.calls, [["/usr/bin/passwd", "-S", "river"]])


if __name__ == "__main__":
    unittest.main()

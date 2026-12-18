# Where QOR OS stands

For Andrew, 18 December 2026. This session started from your newest branch,
`review/prism-web-20261127` (commit `b6b446e`). Its work is on the branch
`os/bare-metal`, pushed to GitHub on 18 December 2026 but not merged into `main`.

**Bare metal first ([QOR-0030](docs/decisions/QOR-0030-bare-metal-first.md)).**
At your direction, the working tree is now only the operating system: Prism (the
compositor, which draws every window, and the shell), Lumen and QOR Kit (the look
and its controls), the services, input, audio, the Store's engine, the system
apps, setup and the installer, the image recipe and the link to the QOR core.

**Set aside, nothing lost.** 661 files left the tree: QQ, ARQADE and its games,
QOR Media, Qonsole, Q Pi, the SDK and the products' scripts. All of them are
kept whole, on GitHub too, at the git tag `parked/2026-12-18` and the branch
`parked/full-tree-2026-12-18`. Qonsole's unsaved Create/edit/Play/Back prototype
was committed first, at the tag `parked/2026-12-18-qonsole-prototype`. A part
comes back by a later record.

**What changed with it.** CI (the automatic build and test runs) no longer has
product steps. A release now also needs Prism run on bare metal on a real
graphics card, so the bar for a release is not lower than before. The Store's
tests keep their sample game, which moved into the Store's test fixtures. The
roadmap now puts booting (Phase 3) before identity and keys (Phase 2).

**Checked this session.** The Windows build configures (CMake). Every pre-commit
check passes, and every Markdown link outside `site/` resolves. The Python tool
tests pass, with the Store's own tests, apart from one failure that was already
on the branch: the GitHub policy test expects 4 workflows and finds 6, since the
website added two. In one full run, isolated-VM tests failed on a machine short
of memory; run alone, they pass.

**Not done yet.** The full C++ build and its test suites haven't run. Free memory
was 1.6 to 2.6 GB, below the project's 3 GB floor for heavy jobs, so they wait
until memory is free.

**Qt licence.** You told me your Qt licence is educational. The repository's
records still say commercial (QTOS-0004, AGENTS.md §7, `docs/release/QT.md`).
The educational agreement installed with Qt limits use to education, on one
computer, with nothing passed to anyone else. A record correcting this is the
next decision.

**Next.** Run the full build and tests, then review the branch with you before
it goes into `main`.
Then comes the next boot gate: the private PC installer opens Prism under the
account made at setup ([image guide](image/README.md#pc-alpha-installer-and-system-updates-acceptance)).

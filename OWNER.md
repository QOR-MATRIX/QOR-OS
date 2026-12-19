# Where QOR OS stands

For Andrew, 19 December 2026.

**QOR OS is paused ([QOR-0031](docs/decisions/QOR-0031-qq-rebuilt-without-qt.md)).**
You told me your Qt licence is educational, then removed Qt from this machine
because of its licence terms. Every C++ and QML part of QOR OS needs Qt, so
nothing here can be built or tested. Until a later record resumes it, no work
is done on QOR OS, and this tree is reference only.

**Work moved to QQ.** QQ, the QOR Engine, is being rebuilt without Qt in a new
private repository, `QOR-MATRIX/qq`, keeping its name. It starts from ARQADE's
eight games' rules, which are plain JavaScript with no Qt, plus their tests,
recorded runs and art tools. Its own `OWNER.md` says where it stands.

**Where the OS work is kept.** On the branch `os/bare-metal` (on GitHub, not
merged into `main`). That branch strips the tree to what boots on bare metal
(QOR-0030). Everything set aside on 18 December is at the tag
`parked/2026-12-18` and the branch `parked/full-tree-2026-12-18`. Qonsole's
prototype is at the tag `parked/2026-12-18-qonsole-prototype`. Nothing is
deleted.

**One exception to the pause ([QOR-0032](docs/decisions/QOR-0032-the-qq-agents-key-stays-home.md)).**
At your request, the branch `fix/qq-agent-key-settings` (cut from
`parked/full-tree-2026-12-18`, on this machine, not pushed) stops two test
settings from sending your Anthropic key elsewhere. `QQ_ANTHROPIC_URL` now
works only for this computer's own address, and `QQ_KEYCHAIN_TARGET` only for
QQ Studio's own test keys. It is not compiled, because Qt is gone. Builds of QQ
Studio made earlier still have the gap: one installed under
`%LOCALAPPDATA%\qq-studio` and two under `build/`. Not running them closes it.
So does removing "QQ Studio/Anthropic API key" from Windows Credential Manager,
or revoking the key in Anthropic's console.

**Never checked on `os/bare-metal`.** The full C++ build and its test suites.
Memory was short on 18 December. Qt was gone by the next try.

**Open for when QOR OS resumes.** Which Qt route it takes: a commercial
licence, open-source Qt (Prism's compositor module would put Prism under the
GPL), or none. Several records still call the licence commercial
(QTOS-0004, `AGENTS.md` §7, `docs/release/QT.md`); a later record corrects
them.

**Note.** GitHub shows QOR-OS as a public repository; QQ's repository is
private.

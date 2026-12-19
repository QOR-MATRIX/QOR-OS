# Rules for everyone working on QOR OS

These rules bind every contributor to this repository: the owner, other
people, and every AI assistant (Claude, Codex, Cursor, Copilot and any other).
They merge Demiurge's rules ([`AGENTS.md` in demiurge-chain](https://github.com/QOR-MATRIX/demiurge-chain/blob/main/AGENTS.md))
with QTOS's build and CI practice, as
[QOR-0001](docs/decisions/QOR-0001-one-rulebook-and-one-decision-log.md)
decided. Where this file and an upstream rule both apply (in the carried code
or the QOR core), the stricter one wins.

## 1. Read these, in this order

1. [`OWNER.md`](OWNER.md): where QOR OS stands, on one page
2. [`docs/ROADMAP.md`](docs/ROADMAP.md): the only roadmap
3. [`docs/decisions/README.md`](docs/decisions/README.md): the only decision log (QOR, QTOS and Demiurge records)
4. [`VISION.md`](VISION.md): what QOR OS is and its architecture
5. [`docs/UPSTREAM.md`](docs/UPSTREAM.md): what is carried from demiurge-chain, and how it moves
6. [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`docs/BUILDING.md`](docs/BUILDING.md), [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md)

[`docs/README.md`](docs/README.md) lists every current document. A document not
in that list is not current.

## 2. The code is the truth

- Verify a claim against the code before repeating it, in a document, a
  commit message or a reply.
- When behaviour changes, update the affected documents in the same change:
  [`CHANGELOG.md`](CHANGELOG.md) always, and whichever of the roadmap, the
  architecture, the building guide or a subsystem's document it touches.
- Never add a second roadmap, status table, decision list or economic model.
  Update the existing one.
- A new decision is a new QOR record in `docs/decisions/`, indexed in
  `docs/decisions/README.md`. A record is never edited to change its decision:
  a later record supersedes it, and both say so.
- **[`OWNER.md`](OWNER.md) is rewritten at the end of every session that
  changes QOR OS.** It stays under one printed page, glosses every term of art
  on first use, and contains no claim that was not checked against the tree in
  that session. A session that leaves it stale is not finished.

## 3. Scope and boundaries

- **This repository** is QOR OS: everything that runs on the device.
- **Paused** ([QOR-0031](docs/decisions/QOR-0031-qq-rebuilt-without-qt.md)). From
  19 December 2026 no work is done on QOR OS or with Qt: the owner removed Qt
  over its licence. This tree, `os/bare-metal` and the `parked/*` tags are
  read-only reference for QQ, which is rebuilt without Qt in `QOR-MATRIX/qq`
  under its own rules. A later record resumes QOR OS.
  [QOR-0032](docs/decisions/QOR-0032-the-qq-agents-key-stays-home.md) made one
  exception, on the branch `fix/qq-agent-key-settings`: QQ Studio's agent key
  settings. Nothing else.
- **Bare metal first** ([QOR-0030](docs/decisions/QOR-0030-bare-metal-first.md)).
  The working tree holds only what QOR OS needs to boot and run natively on
  bare metal. QQ, ARQADE, QOR Media, Qonsole, Q Pi and the SDK are set aside,
  whole, at the tag `parked/2026-12-18`. Don't restore or extend any of them
  without a later record; one comes back with its build, CI, tests and
  documents in the same change.
- **Host resource isolation:** QOR OS and Q Pi do not depend on unrelated
  projects or manage their services. Use the existing QOR heavy-job lock and
  `tools/image/vm_resources.py`; if resources are insufficient, stop the QOR
  attempt and report the shortfall. Never pause, restart or inspect another
  project's services as a QOR build prerequisite. Preserve QOR build and test
  evidence under `build/`. Retired cross-project service wrappers and their
  bookkeeping are removed; do not restore or rerun them.
- **Files from demiurge-chain**, listed in
  [`LICENSES/from-demiurge-chain.txt`](LICENSES/from-demiurge-chain.txt) (now
  only the Ember Climb sample the Store's tests install), stay under
  Apache-2.0. Keep their notices, and mark one changed here with a
  `Changed for QOR OS:` comment near its top. While the products are set aside,
  the rules for their paths ([QOR-0015](docs/decisions/QOR-0015-the-products-are-developed-here.md))
  wait with them.
- **Shared with demiurge-chain**, under Apache-2.0, and changed only as
  [`docs/UPSTREAM.md`](docs/UPSTREAM.md) says: `docs/design/tokens.json`,
  still copied from upstream. ARQADE's rules and run fixtures are not carried
  while ARQADE is set aside; demiurge-chain's copies are the only ones.
- **The QOR core** (keys, profiles, amounts, the chain client) is built from
  demiurge-chain at a pinned commit and is never copied here
  ([QOR-0003](docs/decisions/QOR-0003-the-qor-core-at-a-pinned-commit.md)).
  Change it upstream, under demiurge-chain's `AGENTS.md`, then move the pin.
- **The homepage** lives here in `site/` and deploys from `QOR-MATRIX/QOR-OS`
  to the existing Astra Matrix / qor project ([QOR-0027](docs/decisions/QOR-0027-the-homepage-lives-in-qor-os.md)).
  Keep its carried Apache-2.0 notices, pinned dependencies and separate static build.
- **The network** is the chain, QOR ID, Social and ARQADE's website.
  It stays in demiurge-chain, public, under its rules. QOR OS talks
  to it as services.
- **Unreal Engine** is Epic's ([QOR-0020](docs/decisions/QOR-0020-unreal-engine-on-qor-os.md)). Nothing of the engine, its
  editor or its tools enters this repository, the image or the Store's own content. Until Epic or counsel says otherwise,
  nothing under an engine's folders, nor a log quoting it, goes into an AI assistant's context: its licence limits that.
  Nobody here downloads the engine until the owner has accepted that licence.
- **Unity** is Unity's ([QOR-0021](docs/decisions/QOR-0021-projects-engines-and-two-stores.md)). Nothing of its editor enters this
  repository, the image or the Store's own content. Its terms name AI agents, so no assistant operates its editor or opens anything
  under its install folders. No code of ours touches its editor until that operation has a grant, in Unity's terms, its documentation or
  its written answer, or a legal reading says none is needed. An owner's approval cannot override a third party's terms.
- **QTOS** (`QOR-MATRIX/QTOS`) is frozen: its code at `37b621e`, plus a note saying so (`3ecdded`). Do no new work there.
- **Demiurge's old documentation does not exist.** Its pre-realignment
  documents were deleted on 13 September 2026. Never read, restore, quote or
  rely on them, including from git history. The carried histories begin after
  that date.

## 4. Money

From Demiurge's rules and
[QOR-0006](docs/decisions/QOR-0006-qor-os-1-0-moves-no-money.md):

- **QOR OS 1.0 moves no money.** It has free items and test CGT on the devnet
  only. No code that charges, pays out, holds a balance, or converts between
  dollars and CGT reaches a build anyone installs.
- CGT has 18 decimals. Amounts are integer **embers** in `u128` (1 CGT =
  10^18 embers; a Spark is 10^15). They cross the core's bridge as decimal
  strings.
- Never use floating point for money. Refuse excess precision; never truncate
  an amount.
- Never invent a value that Demiurge's `docs/economics/OPEN_QUESTIONS.md` lists
  as undecided: no issuance, split, curve, burn share, fee or platform share,
  in code, tests or documents. A test that needs one uses an obvious
  placeholder.
- Every mechanic that touches CGT passes the spend test (ADR-002) and names
  its demand sink (ADR-006).

## 5. Language

The QOR OS website uses **QOROS.info** (hostname `qoros.info`) under
[QOR-0029](docs/decisions/QOR-0029-qoros-info-os-website.md). The ecosystem
homepage and first-party service addresses use **QORSYNC.DEV** and its approved service
subdomains ([QOR-0026](docs/decisions/QOR-0026-qorsync-is-the-public-domain.md)).
The project repository is `QOR-MATRIX/QOR-OS`. Never reintroduce retired website
hosts, including in examples or historical copy. Preserve accurate upstream
source/licence links, stable application identifiers and protocol separators;
a source edit is not proof of a live service or a credential migration.

QOR is infrastructure for players and makers, not a vehicle for appreciation
(Demiurge ADR-008). These never appear in copy, comments, identifiers or
documents:

- APY, yield, or return in the financial sense;
- ROI, investment, passive income;
- any statement about CGT's price or future value.

Makers are paid when their work is used, licensed or remixed.

## 6. Keys and secrets

- **Code that handles keys lives only in the QOR core.** QOR OS reaches it
  through the bridge, and no command answers with a key. On the device the
  vault is a service of its own, outside Prism and every app, and its
  approvals are drawn by Prism in the trusted layer.
- **A creator's own key for an outside provider is not a QOR key.** QQ
  Studio's agent key, for example, stays in the platform's keychain: the
  Credential Manager on Windows, the Secret Service on Linux
  ([QOR-0011](docs/decisions/QOR-0011-the-creators-provider-key-in-the-secret-service.md)).
  It is never written to a file, a setting or a log.
- **Nothing secret reaches a log**, test output, CI output, screenshot or
  commit. That covers tokens, keys, passwords, recovery phrases, backup
  codes, sign-in links and email addresses. A new flow that handles one of
  them is checked for this in the same change, whatever the value is called.
- **Whatever comes from outside is text.** A window's title, a file's name or tags, a
  device's name, a notification, another player's alias or a model's answer shown by a
  Qt `Text` sets `textFormat: Text.PlainText`: Qt otherwise guesses rich text, which
  can paint any picture at any size and fetch it.
- **Secrets stay out of the repository:**
  - The Store's signing keys live on the owner's machine, in
    `~/.qor-os/store-signing/` (moved from QTOS's `~/.qtos/store-signing/` on
    27 October 2026, with a dated backup beside them). Never read, print, copy
    or move them unless the owner asks.
  - Qt Account credentials (`qtaccount.ini`) are never printed or copied into
    the tree.
  - Runner registration tokens are piped from `gh`, never printed.
  - Never open `.env` files, files named `*secret*`, or key files belonging to
    demiurge-chain.
- SQL values are bound, never written into a statement.

## 7. Building, testing and CI

QTOS's practice, which QOR OS keeps:

- **Qt 6.12, the commercial kit, only**
  ([QTOS-0004](docs/decisions/qtos/QTOS-0004-commercial-qt-and-proprietary-repository.md),
  [QTOS-0005](docs/decisions/qtos/QTOS-0005-qt-6-12-baseline.md)).
  Builds use the CMake presets; CI's presets treat warnings as errors and
  require the QOR core.
- **Rust 1.91 or later** builds the QOR core through Corrosion; CI uses 1.98.1.
- **Before calling work done:**
  - `cmake --build --preset <preset>` builds without warnings, and
    `ctest --preset <preset>` passes;
  - `tools/ci/check_hardening.py <build folder>` passes;
  - `all_qmllint` reports zero warnings;
  - `pre-commit run --all-files` is clean (clang-format 20.1.8, generated
    tokens, SPDX headers, no secrets);
  - a change to code that reads what something else hands it (a file, a socket,
    a game, a Wayland client, a device) is run under the `linux-asan` preset, and
    its hostile input has a test.
- **The security bar is checked by machines**
  ([QOR-0018](docs/decisions/QOR-0018-the-security-and-quality-bar.md)): exploit
  mitigations on every program, what CI runs pinned by content, secrets looked
  for at the door and in the history. Never add a target, an action or a download
  outside it. A suite hears nothing of the machine it runs on: no real controller,
  sound device or keyring.
- **Every source file carries `SPDX-License-Identifier`**, except the files
  from demiurge-chain, which keep their own notices.
- **New behaviour has tests**: Qt Test for C++, Qt Quick Test for QML logic,
  `unittest` for Python, and golden images for Kit components.
- **Render on demand.** No continuous frames or wakeups when nothing changes.
  Shell and Kit changes are benchmarked before and after on the same machine
  ([docs/PERFORMANCE.md](docs/PERFORMANCE.md)).
- **CI's Qt jobs are paused, and their self-hosted runners stopped, until a replacement
  is shown to be isolated** ([docs/CI.md](docs/CI.md#what-ci-trusts)). A runner being
  online is not a build having passed, and Release readiness fails while a required
  build or test did not run. Until then, a result is a run on the machine that states
  its commit, commands, environment, failures and skips.
- **Report failures honestly, with the output.** Never weaken a test or a
  check to make it pass. Loosening a check is the owner's decision.
- **On the owner's Windows machine:**
  - Never kill or relink a running `qor-shell` from `build/windows-release`;
    build and test in another preset's folder (`build/ci-windows`).
  - `tools/store/build_store.py fixtures` re-signs everything and is not
    idempotent. Run it only when fixtures must change, never chained into a
    commit.

## 8. Working agreements

- Use maintained, proven frameworks and primary upstream documentation. Choose
  foundations that meet QOR OS's architecture, licensing, security, accessibility
  and measured performance requirements; keep new dependencies pinned and checked.
- Commit and push only work the owner has asked for. Never publish an image,
  release, package or deployment without the owner's explicit word.
- Commit messages say what changed and why, in plain words. Commits by an
  assistant end with its `Co-Authored-By` line.
- Ask the owner before naming a new product, service or public module.
- **Names** ([QOR-0009](docs/decisions/QOR-0009-the-name-is-qor-os.md)). The product is **QOR OS**:
  two words, capitals, one space, in prose, the interface and metadata. Where a
  space cannot go:
  - `qor-os` for the repository, packages, artifacts and the CMake project;
  - `qor` in code: the `qor::` namespace, `qor_*` targets, `qor-*` programs
    (`qor-shell`, `qorctl`, `qor-simd`), `qor.*` logging categories;
  - `QOR.*` QML modules, beside the carried `QOR.Media`;
  - `QOR_*` options, environment and CI variables;
  - `dev.qorsync.*` for identifiers that need a domain (Store packages).

  "QTOS" names only the predecessor: its frozen repository, its records
  (QTOS-0001 to 0010) and its history.

  The parts keep their names: Prism (compositor and shell), Lumen (design
  language), Beam, Shelf and Rail.

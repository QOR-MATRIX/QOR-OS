# QOR-0031: QQ is rebuilt without Qt in its own repository; QOR OS and Qt work pause

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** the owner
- **Relates to:** amends [QOR-0001](QOR-0001-one-rulebook-and-one-decision-log.md)
  (decision 1, for QQ only); pauses the order of work in
  [QOR-0030](QOR-0030-bare-metal-first.md); takes up QQ, set aside by QOR-0030;
  keeps [QOR-0006](QOR-0006-qor-os-1-0-moves-no-money.md),
  [QOR-0017](QOR-0017-arqades-new-games.md),
  [QOR-0020](QOR-0020-unreal-engine-on-qor-os.md) and
  [QOR-0021](QOR-0021-projects-engines-and-two-stores.md) in force for QQ

## Context

- On 18 December 2026 the owner said their Qt licence is educational, not the
  commercial licence that [QTOS-0004](qtos/QTOS-0004-commercial-qt-and-proprietary-repository.md),
  [`AGENTS.md`](../../AGENTS.md) §7 and [`docs/release/QT.md`](../release/QT.md)
  record. The educational agreement allows learning on one computer and no
  distribution. On 19 December the owner deleted Qt from the development
  machine because of these licensing issues. Every C++ and QML part of QOR OS
  needs Qt, so nothing of QOR OS can be built or tested.
- QQ, the QOR Engine, was parked whole at the tag `parked/2026-12-18` with
  ARQADE and its games (QOR-0030). Research on 19 December, kept in QQ's
  repository as `docs/research/next-gen-engine-options.md`, found at that tag:
  - About 5,500 lines of ARQADE's game rules (`products/arqade/games/*/logic/*.mjs`)
    are plain JavaScript with no Qt, no clock and no `Math.random`. Each exposes
    `create`, `step` and `replay` over QQ's run format (`qqRun: 1`).
  - Their Node tests, pilots and level solver (about 2,600 lines), 10 recorded
    runs with pinned outcomes and SHA-256 digests, and about 6,700 lines of
    standard-library Python generators carry over unchanged.
  - About 1,000 lines of QQ's own C++ (box kinematics, the seeded `Random`,
    `RunRecord`, the Tiled reader) port with modest work.
  - Everything that draws, plays sound, simulates 3D physics, loads scenes or
    edits was Qt's own code or QML around it, and must be replaced. QQ's 19,215
    lines of Qt tests become its successor's specification.
- Alternatives weighed in that research: a pinned Bevy (MIT or Apache-2.0),
  Fyrox (MIT), a composed Rust stack, Godot (MIT) through GDExtension, and a
  custom C++ stack on SDL3. Unreal Engine and Unity stay out (QOR-0020,
  QOR-0021). Flax charges a royalty and was set aside.

## Decision

1. **QOR OS and Qt work pause from 19 December 2026.** The QOR-OS tree, the
   branch `os/bare-metal` and the `parked/*` tags stay as they are, as
   read-only reference. No build, CI, image or document work is done on QOR OS
   until a later record resumes it. QOR-0030's order of work is paused, not
   reversed. Which Qt route QOR OS would take (commercial, open source or none)
   and the correction of the records that call the licence commercial are left
   to that later record.
2. **QQ is rebuilt without Qt, keeping its name.** The owner chose to keep
   "QQ" on 19 December 2026. It lives in a new private repository,
   `QOR-MATRIX/qq`, with its own rules (`AGENTS.md`), roadmap and owner's page.
3. **Nothing Qt made enters QQ.** No Qt code, QML, Qt headers or files Qt's
   tools generated (for example `balsam` output) are copied. What QQ carries
   from the tag: ARQADE's rule modules, their tests and recorded runs, the
   Python generators, and QQ's own C++ as a source to port. The parked tree is
   read with `git show parked/2026-12-18:<path>` and is otherwise reference.
4. **Rules first.** QQ's core is a headless Rust library that runs the existing
   `.mjs` rules unchanged in an embedded QuickJS interpreter (MIT), keeps QQ's
   tick order and `qqRun: 1`, and must replay every recorded run to its pinned
   outcome and digest. Presentation (drawing, sound, input) is a pinned Bevy and
   never decides an outcome; Godot is the fallback, behind the same core. The
   milestones and their decision gates are QQ's roadmap.
5. **QQ keeps its own records**, `QQ-NNNN` in its `docs/decisions/`, from
   QQ-0001. This amends QOR-0001's decision 1 for QQ only; QOR OS's records
   stay here. QQ's rules carry this repository's money, language, secrets and
   licence rules unchanged: QOR-0006 (no money moves), QOR-0017 (rewarded
   outcomes come from the rules), QOR-0020 and QOR-0021.
6. **Shared rules stay shared.** The rule modules ARQADE's server shares with
   demiurge-chain stay under the Apache License 2.0 and in step with
   demiurge-chain's copies; so do the new games' rules, tests, pilots and
   solver, which `LICENSE` at the tag puts under that licence.

## Consequences

- QOR OS stops moving. Its pending work (the full build of `os/bare-metal`,
  the bare-metal boot, the licence letter) waits for a later record.
- QQ can be built and tested with no Qt at all, and every claim about the new
  engine is checked by replaying the recorded runs.
- Two decision logs now exist, one per repository. A decision that touches
  both is recorded in both, each citing the other.
- This decision was wrong if the first milestones show that QuickJS cannot
  reproduce Node's digests, or that Bevy cannot be built and kept current on
  the owner's machine, and no fallback in QQ's roadmap answers it.

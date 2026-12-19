# QOR-0030: Bare metal first: the products, Qonsole, Q Pi and the SDK are set aside

- **Status:** Accepted; its order of work paused from 19 December 2026 by
  [QOR-0031](QOR-0031-qq-rebuilt-without-qt.md)
- **Date:** 2026-12-18
- **Deciders:** the owner
- **Relates to:** [QOR-0005](QOR-0005-every-display-at-its-own-refresh.md),
  [QOR-0007](QOR-0007-what-1-0-ships.md),
  [QOR-0015](QOR-0015-the-products-are-developed-here.md),
  [QOR-0017](QOR-0017-arqades-new-games.md),
  [QOR-0019](QOR-0019-ever-rift-and-darkveil.md),
  [QOR-0020](QOR-0020-unreal-engine-on-qor-os.md),
  [QOR-0021](QOR-0021-projects-engines-and-two-stores.md),
  [QOR-0025](QOR-0025-q-pi-development-edition.md)

## Context

Phase 1 was planned at two to four weeks from 27 October 2026. On 18 December
its exit, Orb Run playing inside Prism on Linux with a DualSense, was still
open. Over the same weeks the work spread across the products (QQ, ARQADE and
its games, QOR Media), the Qonsole launcher, the Q Pi kernel and image, the
SDK, two engines and two stores, while nothing reached `main` after
20 November.

The owner directed that everything not needed for QOR OS to boot and run
natively on bare metal be set aside, kept whole, and left out of the work until
the operating system boots and runs.

Checked against the tree on 18 December: the products, Qonsole and Q Pi already
built apart from the operating system (no `add_subdirectory` of them in the
top-level `CMakeLists.txt`). The operating system's build reached them only
through QQ's version number for the Store's demonstration. Its tests reached
them through QQ's Ember Climb sample, which the Store's tests install. CI
reached them through the product steps in Build and the ARQADE Node tests in
Lint. `prism/shell/producthost.cpp` and the Library read what a product or QQ
game says of itself. They depend on no product's code, and Prism's suites test
them with stand-ins (`prism-test-*`).

## Decision

1. **The working tree holds the operating system:** Prism (compositor and
   shell), Lumen and QOR Kit, the platform plugins, the service contracts and
   simulator, input, audio, the Store's engine, the first-party system apps,
   setup and the installer, the image recipe, the QOR core's link, and the
   tooling, tests and documents for them. The homepage and OS website in
   `site/` stay, under [QOR-0027](QOR-0027-the-homepage-lives-in-qor-os.md)
   and [QOR-0029](QOR-0029-qoros-info-os-website.md).
2. **Set aside, kept whole** at the tag `parked/2026-12-18` and the branch
   `parked/full-tree-2026-12-18`:
   - QQ (`products/qq/`: Studio, Player, agent, runtime, samples);
   - ARQADE's app, games, Node tests and run fixtures (`products/arqade/`);
   - QOR Media (`tools/qor-media/`);
   - Qonsole (`apps/qonsole/`, `tests/qonsole/`); its uncommitted
     Create/edit/Play/Back prototype of 21 November was committed first and is
     at the tag `parked/2026-12-18-qonsole-prototype`;
   - Q Pi (`image/pi/`, `tests/pi/`, `cmake/QorPiNative.cmake`, the
     `tools/image/pi_*.py` helpers and their tests);
   - the SDK (`sdk/`) and its developer catalogue (`tools/dev/developer.py`);
   - the products' development scripts and their tests (`tools/dev/products.*`,
     `products-tests.ps1`, `products-report.py`, `products-display.qml`,
     `first-journey.py`, `secret-service.py`) and
     `cmake/QorSpatialAudioMetadata.cmake`, which only QQ used.
3. **What stays in 1.0 ([QOR-0007](QOR-0007-what-1-0-ships.md)):** the Shell,
   Keys, Store, System and People rows, and Steam and Proton through gamescope.
   The rows for QQ games, ARQADE, making games (QQ Studio and the QQ Player) and
   QOR Media wait. Each product comes back as an application on the booting
   operating system, by a record of its own.
4. **Shared with demiurge-chain:** ARQADE's rule modules and run fixtures are no
   longer carried here, so [QOR-0015](QOR-0015-the-products-are-developed-here.md)
   decision 2 and [QOR-0017](QOR-0017-arqades-new-games.md)'s shared rules wait
   with them. demiurge-chain's copies are now the only working copies. Demiurge's
   one look (`docs/design/tokens.json`) and the QOR core's pin
   ([QOR-0003](QOR-0003-the-qor-core-at-a-pinned-commit.md)) are unchanged.
5. **The order of work** puts the boot path first:
   - Phase 1's exit becomes Prism with Lumen, Home and the system applications
     running on native Linux on the reference laptop, with a DualSense and
     sound, and Linux CI running the operating system's suites.
   - Phase 3, booting and playing PC games, comes before Phase 2, identity and
     keys. Its exit no longer names Orb Run.
   - Phase 2's exit no longer names publishing from QQ Studio.
   - Q Pi, Qonsole, the engines' adapters, project workspaces, the two stores'
     publishing and commerce, ARQADE's new games, console capture and optional
     applications wait with the parts they need.
6. **Release readiness** no longer requires the products' suites. In place of
   the products' run on a graphics card, it requires Prism run on bare metal on
   a graphics card, unrelaxed (QOR-0005), so no release is ready on less
   evidence than before.
7. **Bringing a part back** is a later record. It restores the part's paths from
   the tag (`git restore --source=parked/2026-12-18 -- <paths>`) and puts back
   its build, CI, tests and documents in the same change.

## Consequences

- Less is built, tested, read and kept current: 661 files leave the tree. A clean clone is smaller, and every check covers only the operating
  system.
- The Store's demonstration keeps its tests: Ember Climb, which came from
  demiurge-chain under Apache-2.0, moved unchanged to
  `tests/store/fixtures-demo/source/ember-climb/`. QQ's version, `0.1.0`, which
  the demonstration's listings name, is pinned in `store/CMakeLists.txt`.
- `LICENSES/from-demiurge-chain.txt` now lists only those nine files.
  `tools/ci/check_headers.py` checks the rest of the tree.
- `tools/upstream/demiurge.sh` keeps only the look and the core's pin.
- The history scan still reads the set-aside files in old commits, so
  gitleaks keeps its two narrow allowances for them.
- Comments in Prism, the Store and the tests that name a product file mean it
  as it is at the tag.
- Documents keep their dated evidence about the set-aside parts as history; the
  procedures for them are at the tag.
- Restoring a product means updating it to whatever the operating system's
  interfaces have become by then. The longer it waits, the larger that is.
- This would be wrong if booting were blocked on something only a product
  provides. Prism's product host and Library depend on no product's code, and
  are tested with stand-ins.

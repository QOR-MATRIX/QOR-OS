# Roadmap

**Paused from 19 December 2026** ([QOR-0031](decisions/QOR-0031-qq-rebuilt-without-qt.md)):
Qt was removed over its licence, and work moved to rebuilding QQ without Qt in
`QOR-MATRIX/qq`, whose roadmap is its own. Nothing below moves until a later
record resumes QOR OS.

The only roadmap for QOR OS. Each phase ends at its **exit**, shown working,
not on a date; durations are rough guides for one founder working with agents.
What 1.0 contains is [QOR-0007](decisions/QOR-0007-what-1-0-ships.md). The
phases are tracked as GitHub milestones.

Dated completed items below preserve the result at that revision and environment;
they are not a rerun on today's branch. Qt CI jobs remain paused pending isolation
([CI.md](CI.md#what-ci-trusts)). Private x86-64 VM evidence is in
[the image deliverable](#release-deliverable--the-image); Q Pi is set aside.

QOR OS began on 26 October 2026 from QTOS's Phase 0 and most of its Phase 1
([history below](#history-qtos-phases)) and from Demiurge's device-side
products ([UPSTREAM.md](UPSTREAM.md)).

## The order of work

**Bare metal first, 18 December 2026** ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)). The owner set aside everything QOR OS
does not need to boot and run natively on bare metal, that is, on the computer's own hardware with no other operating
system underneath. QQ, ARQADE's app, games and tests, QOR Media, the Qonsole launcher, Q Pi, the SDK and the products'
development scripts have left the working tree. They are kept whole at the git tag `parked/2026-12-18` and the branch
`parked/full-tree-2026-12-18`; Qonsole's prototype of 21 November is at the tag `parked/2026-12-18-qonsole-prototype`.
The working tree holds the operating system: Prism (compositor and shell), Lumen and QOR Kit, the platform plugins, the
service contracts and simulator, input, audio, the Store's engine, the system applications, setup and the installer,
the image recipe and the QOR core's link. Each set-aside part comes back as an application on the booting operating
system, by a record of its own. A section below that waits with a set-aside part keeps its heading; its full text is in
this document at the tag.

The [PC Alpha evidence matrix](../site/os/content/en/alpha/compatibility.md) records feature, stage, tested revision and
platform, dependencies and the next acceptance step. Offline Standard login is the first installed-desktop gate.
Integration with Demiurge, QOR ID and sign-in stays on hold and follows the boot path as Phase 2; existing pins and
ownership contracts are unchanged.

The owner's 14 November direction is one canonical development repository for QOR OS, Q Pi, Demiurge Chain, ARQADE and
associated systems ([QOR-0028](decisions/QOR-0028-plan-one-canonical-development-repository.md)). It needs a separate
consolidation plan first, with verified history, licence and access boundaries, consumers, deployments, cutover checks
and rollback. Destination and visibility remain undecided, nothing authorizes a migration or restructuring, and current
contracts remain in force.

The QORSYNC.DEV homepage lives in `site/` here and deploys from QOR OS `main` to the existing Astra Matrix / qor project
([QOR-0027](decisions/QOR-0027-the-homepage-lives-in-qor-os.md)); the OS website stays beside it
([QOR-0029](decisions/QOR-0029-qoros-info-os-website.md)). Their build and privacy checks are separate from device
qualification. [HOSTING.md](HOSTING.md) records the connection and the live-deployment verification of 13 November, with
receipts in `build/development-2026-11-13/session-09/`.

The QOR core's pin is unchanged. Upstream's service audit still fails: stable SQLx 0.9.0 excludes the SQLite binding
versions patched for RUSTSEC-2026-0459, and no exception or dependency-source override was added (receipts:
`build/development-2026-11-13/session-10/`). The upstream repair is in demiurge-chain's draft PR #118.

The owner's milestones, in the order [QOR-0030](decisions/QOR-0030-bare-metal-first.md) set, which replaces the order of
[QOR-0021](decisions/QOR-0021-projects-engines-and-two-stores.md). The phases and sections below say what each holds. A
step is done when it is integrated and its checks have evidence, kept to the configuration they ran on.

1. **Phase 1's exit, amended:** Prism with Lumen, Home and the system applications running on native Linux on the
   reference laptop, with a DualSense and sound, and Linux CI running the operating system's suites. The baseline checked
   on 1 November against an outside review of `a3a2fd4` still frames it: the repository is now private
   ([SECURITY.md](../SECURITY.md#known-limits)), and `image/` has no accepted boot or install path yet (the startup and
   installer branding has a checked data layer and a first-run app, and a confined Fedora/QEMU VM lab followed under
   [QOR-0024](decisions/QOR-0024-disposable-vm-installation-lab.md)).
2. **Phase 3, booting:** the image on Fedora Atomic with bootc (an image-based system that is updated and rolled back
   whole), installation, updates with rollback, Prism's own KMS backend (kernel mode setting: Prism driving the displays
   itself, each at its own refresh rate), and Steam and Proton inside gamescope (Valve's nested compositor for games).
3. **Phase 2, identity and keys:** the vault service, one QOR ID sign-in with offline login, and Social in the shell.
4. **Phase 4, the ecosystem, then the release gates below.** The set-aside parts return here, each as an application on
   the booting operating system by a record of its own. Publishing remains the owner's act.

## Phase 0 · Clear the ground

**Complete, 27 October 2026.** *A few days.* Exit: `qor-os` builds and tests in CI on Windows and Linux, the carried
products included on Windows.

- [x] Disk space for the work: 204.7 GB free on the build drive (was 9.6 GB), by cleaning Demiurge's Rust build output
- [x] `QOR-MATRIX/qor-os`, private, seeded with QTOS's full history; QTOS frozen at `37b621e`, with a note pointing here (`3ecdded`) ([QOR-0002](decisions/QOR-0002-one-repository-from-qtos-and-demiurge.md))
- [x] QQ, ARQADE's app, games and fixtures, and QOR Media carried from demiurge-chain with their history, at upstream paths; `tools/upstream/demiurge.sh` pulls and patches ([UPSTREAM.md](UPSTREAM.md))
- [x] The QOR core built from demiurge-chain at a pinned commit and tested through its C bridge (`core/`, `tst_qorcore`; [QOR-0003](decisions/QOR-0003-the-qor-core-at-a-pinned-commit.md))
- [x] One rulebook ([AGENTS.md](../AGENTS.md)) and one decision log, QOR-0001 to QOR-0009 ([decisions/](decisions/README.md))
- [x] The carried products build and pass their suites here (`tools/dev/products.ps1`)
- [x] One name: QOR OS in the interface, the documents and the code, QTOS only for the predecessor (27 October, [QOR-0009](decisions/QOR-0009-the-name-is-qor-os.md))
- [x] The CI runners serve QOR OS: from the organisation since 27 October, from the repository since 29 October, when GitHub stopped giving the organisation's runners jobs ([CI.md](CI.md#where-the-runners-are-registered))
- [x] CI green on Windows (with the products) and Linux: the first run on 26 October passed every job, the products on their first attempt
- [x] Demiurge's L13.2 merged upstream (#107, `e99c7ce`, 27 October: QOR ID's client, the chain client, Social's client, the Library's index, the Mesh and Qontrol in the core), and the core's pin moved to it with the `desktop` feature ([UPSTREAM.md](UPSTREAM.md#moves-so-far))

## Phase 1 · One stack

*About 2–4 weeks, from 27 October 2026.* Exit, amended on 18 December ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)): Prism
with Lumen, Home and the system applications runs on native Linux on the reference laptop, with a DualSense and sound,
and Linux CI runs the operating system's suites. The earlier exit, Orb Run playing inside Prism and Linux CI running QQ's,
ARQADE's and QOR Media's suites, waits with the products.

**Set aside on 18 December.** The dated product and Q Pi evidence that filled this phase from 13 to 17 November is kept
whole in this document at the tag `parked/2026-12-18`, with summaries in [CHANGELOG.md](../CHANGELOG.md) and receipts under
`build/`: QQ's scene, gameplay, Player, Store-launch, agent and creator-journey runs and its lint corrections; the Q Pi
native builds and remote diagnostics; and the Pi kernel's V3D wait backport, its kernel tests and its recovery plan. The
evidence kept below concerns Prism, the core-enabled operating-system build, the Store's engine, the runners and the
tooling.

**13 November: upstream dependency repair.**
Upstream's workflow hardening passes the required build/test jobs at `97dcb13`:
213 chain, 245 core and 109 Launcher host tests pass, with 10/five ignored
core/host tests. The service audits remain failed. The separate two-validator
recovery check passes all 13 checks on a hosted local test network; its optional Rust 1.100 report retains the SDK macro
lint blocker (66 generated DRC-369 diagnostics). The required compiler stays
1.98.1 and QOR OS's core pin is unchanged; [UPSTREAM.md](UPSTREAM.md) owns the
repair and integration procedure.

The later native Pi continuation completed the added Prism boundary regressions
in both Release and ASan/UBSan: all seven selected suites pass without skips,
including 43 pointer-capture and six window-management Qt Test results. The
test-only correction activates a second client through Shelf after asserting
focus-stealing prevention. All 11 programs in each configuration pass hardening
and ARM64/16-KiB checks; Release QML lint has zero warnings. These focused builds
exclude the core and use software rendering and product stand-ins. On 13 November,
all 66 saved Prism/QQ evidence files and 1,404 source files were rechecked; local
differences from the built snapshot were documentation only. Native receipts:
`build/q-pi-connect-2026-11-12/session-01/`. Earlier Windows/WSL attempts below
remain historical evidence for that host, not a blocker on the completed Pi runs.

The 13 November core-enabled Windows configure/build completes, all 22 selected
software suites pass without failed/skipped suites, hardening passes 33 programs
and QML lint has zero warnings. The pinned `proc-macro-error2` 2.0.1 dependency
still emits Rust's future-compatibility warning; the warning-free gate remains
unmet and requires an upstream fix followed by a reviewed core-pin update.
These tests exclude GPU-labelled suites and do not cover full products, native
Linux OS acceptance or isolated CI. On the Pi, the unchanged pinned core builds
with the `desktop` features and Rust 1.98.1; its C bridge suite passes nine Qt
Test results without failures/skips, and the program passes hardening and
ARM64/16-KiB checks. Its dependency warning remains too. This focused target
does not complete the full native OS build/test gate. Receipts:
`build/development-2026-11-13/session-01/`.

The later continuation after pushing `9d67ab2` completes the full core-enabled
native development build and all 27 suites selected without the `gpu` label.
The first run exposed four Store cases failing in two suites because signed
demonstration metadata omitted `linux-arm64`. The fixture generator and its
regression now include ARM64; only demonstration signatures/metadata changed,
with all packaged content preserved. The final 27-suite run has no failures or
skips; 42 programs pass hardening, 44 linked files pass ARM64/16-KiB layout checks,
and QML lint is warning-free. All 15 generator tests and three affected Windows
Store/Library suites pass. QQ's full scene-data and Player sandbox suites pass
56 and three Qt Test results, including setup/cleanup, without failures/skips.
The Rust warning still prevents warning-free acceptance; full product/sanitizer,
whole-journey, GPU and isolated-CI gates remain. Receipts, including initial
failures: `build/development-2026-11-13/session-02/`.

Windows/Linux Qt runners remain offline and unqualified for isolation. The local
session lacks Hyper-V administration rights and has no verified isolated VM;
observed free memory cannot fit the planned 6-GiB VM while retaining the 3-GiB
host floor. No runner flag, guard or unrelated service was changed. These are
separate blockers from the native software tests.

**Earlier 12 November Windows/WSL continuation.**
The warning candidate at the pushed `01ba206` checkpoint compiled without warnings in the focused Qt 6.12
Linux Release and ASan/UBSan builds. Each passes all 42 pointer-capture results
with zero failures/skips, including unique announcements and bind/destroy/rebind
for all five custom managers, cursor-shape v1/v2 and last-binding destruction.
Each also passes `tst_prismoptions`, `tst_prismoptions_device`, `prism_products`
and `prism_untrusted`. Root `all_qmllint` reports zero warnings in both builds;
hardening passes 15 Release and 36 sanitizer programs. Eighteen exercised program
identities were verified, with both sanitizer runtimes linked by all nine
sanitizer programs. Leak detection was off. The production/test sources remained
unchanged during this validation; the prior twelve-to-zero Windows metadata
differential is retained as separate historical evidence.

The owner explicitly requested optional host-service cleanup after the memory
refusals. One build then stopped at 3,040 MiB; additional cleanup allowed the
complete rerun under the original coordinator and unchanged 3,072-MiB guard.
Tests remained hidden, GPU-fenced and limited to software/virtual devices.
Startup settings were unchanged. This owner-authorised maintenance creates no
QOR service dependency or automatic cleanup step. The core library was disabled
in these focused caches; full-OS, product, hardware and isolated-CI acceptance
remain separate. Current evidence: `build/prism-completion-2026-11-12/session-02/`.
The original candidate and metadata logs remain under
`build/prism-metadata-2026-11-10/` and `build/prism-resume-2026-11-10/`.

The local continuation adds a real delayed-acknowledgement regression: normal
focus changes supply two configure serials; geometry cannot resize the shell
before acknowledgement or after only the older reply. A commit of unchanged
geometry after the latest reply must adopt it. `WindowManagement` moved unchanged
to dedicated production files shared by Prism and a new in-process suite covering
null/wrong objects through direct and invokable calls. No production hook or
copied implementation was added. The initial 2,384-MiB admission refusal remains
in `build/prism-boundary-2026-11-12/session-01/`. The measured-memory continuation
fixed the test target's directory-scoped Qt imports; Release configuration and
generation then succeeded, and the extracted production source compiled. The
build remains incomplete and the new tests and sanitizers are unrun. Clean WSL
page-cache reclamation admitted compilation, which stopped at 2,956 MiB. A fresh
incremental run with a stricter temporary 256-MiB job-memory pressure threshold
stopped at 3,060 MiB against the unchanged 3,072-MiB floor. Only owned scopes were
stopped. Subsequent idle Search/Widgets cache trimming produced a modest observed
headroom increase, without a further compile attempt. ChatGPT, the voice call and
active work stayed untouched; no service/security/startup changes or app closures
occurred. Evidence: `build/prism-boundary-2026-11-12/session-02/`.

The next continuation reverified all 16 saved source hashes, 78 evidence files
and both incremental caches. After one measured clean guest-cache reclamation,
30 seconds of resident host headroom passed admission. Release resumed at about
3,519 MiB, then stopped at 3,008 MiB against the same 3,072-MiB floor. No new
compilation unit or test completed; no unchanged retry followed. Current evidence:
`build/prism-boundary-2026-11-12/session-03/`. Source and active work remain intact.

The later explicitly authorised resource review preserved all 23 incoming file
fingerprints and 57 sealed research evidence files. No service/application was
stopped: the reviewed Google Play Games service's normal stop request could not
open the service from this non-elevated session. A single clean guest-cache
reclamation passed an observer-resident check, but the actual validation scope
was stopped before admission at 2,869 MiB, 203 MiB below the unchanged floor.
No build/test ran and no further validation attempt followed. Current receipt:
`build/prism-resource-2026-11-12/session-01/handoff.json`. Additional sustained
worker-resident headroom or a qualified builder remains the dependency.

An independently authorised research implementation improves the existing
benchmark gate's evidence checks, using portable tests and preserved reports;
it does not change Prism's runtime sources or advance a blocked milestone.
The [performance assessment](PERFORMANCE.md#implementation-assessment-against-the-current-tree-2026-11-12)
distinguishes that implemented improvement, existing mechanisms and deferred
runtime/hardware experiments.

On 13 November all 51 benchmark-validator and Linux launcher/bundle fixture tests
pass on the Pi, with zero failures/errors/skips. This closes the 25 cases skipped
by the earlier Windows run. The fixtures use inert programs and hardware metadata;
they establish tooling behavior, not compositor timing or physical-device results.
Receipts: `build/development-2026-11-13/session-01/native-gate-20261113/`.

Continue in the owner's order: run the full core-enabled OS checks, then prove
runner isolation before Qt CI resumes. Native focused
Prism validation above completes that earlier prerequisite. Recheck workers,
the original OS lock and resident headroom before each job. The owner authorised
committing and pushing the reviewed increment on 13 November. The existing Lumen tokens, accessibility,
golden-image comparisons and same-machine performance gates continue to govern
visual changes; this validation work does not claim a new visual or speed gain.

- [x] QQ, ARQADE's app and games, and QOR Media were developed here from 29 October
  ([QOR-0015](decisions/QOR-0015-the-products-are-developed-here.md)), with demiurge-chain's copies frozen (its ADR-126).
  Set aside on 18 December ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)): demiurge-chain's copies of ARQADE's rule modules and
  recorded runs are now the only working copies
- [ ] QQ, ARQADE and QOR Media build and pass their suites on Linux: **waits with the products** ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)).
  The platform seams planned for them and their software-only Linux results of 1 November are in this document at the
  tag `parked/2026-12-18`. Two of those seams belong to the operating system and stay: QOR.Input's gamepad backends
  (`qor_gamepads`, 30 October), and Prism placing clients' windows on Wayland
  ([QOR-0010](decisions/QOR-0010-on-wayland-prism-places-the-products-windows.md))
- [x] Each runs as a Wayland client of Prism, and Prism places it (the launcher's `place` request becomes a Prism layout request)

  **ARQADE and QOR Media, 29 October:** Prism hosts them.
  - `ProductHost` starts each as a Wayland client of Prism. It speaks the launcher's side of the host protocol, and
    places and names their windows by its own plan and records ([ARCHITECTURE.md](ARCHITECTURE.md#hosted-by-prism)).
  - `tst_producthost` tests the protocol on Windows and Linux. `prism_products` tests the hosting with stand-ins,
    hidden, in Linux CI.
  - The real ARQADE and QOR Media ran in a hidden, GPU-fenced Prism: their windows landed at the planned frames, and
    closing them ended them.

  **QQ Studio and the QQ Player, 30 October:** Prism starts them with no channel (QQ Studio's publishing waits for
  the vault service, Phase 2), and every client's window, theirs included, opens at the size it asks for, fitted to
  the work area, where Prism used to open it at 960 × 640. QQ Studio is in Beam; the QQ Player plays the scene the
  shell gives it (`Desktop.playQQGame()`), one game at a time. The real QQ Studio and QQ Player ran in a hidden,
  GPU-fenced Prism: the Studio at its own 1600 × 960, the Player playing Orb Run at its own 1280 × 720, and closing
  each ended it.
- [ ] The controller service drives QQ through `Input`'s gamepad seam; ARQADE and QOR Media gain controller focus
  navigation: **waits with the products** ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)). The 30 October work is in this document at
  the tag `parked/2026-12-18`; Prism's side, checked by `prism_products` with stand-ins, stays in the operating system. A
  real DualSense on a Linux machine is now part of this phase's exit
- [x] Lumen's tokens theme every app: Demiurge's one look (`docs/design/tokens.json`) mapped onto Lumen roles, with one source

  **30 October** ([QOR-0016](decisions/QOR-0016-the-products-wear-lumen.md)):
  - The mapping is `lumen.tokens.json`'s `products.colors`: each of the look's 21 colours, a Lumen role. Its inks are
    tested to read at 4.5:1 on its grounds at every accent and contrast, the faintest at 4.0:1 on the raised one, as
    Lumen's own tertiary text.
  - Prism resolves the roles dark, with the person's accent, tint and contrast. It sends them to ARQADE and QOR Media as
    they connect and whenever they change (`theme`), and passes them to every product as it starts
    (`QOR_THEME_COLORS`), which QQ's `Look` takes.
  - **Left**, should either be wanted: Lumen's faces and type scale for the products, and its light appearance.
- [x] A controller-first **Home** and **Library** in the shell: QQ games, ARQADE, media

  **30 October** ([SHELL.md](design/SHELL.md#home-and-the-library-homeqml-homeshelfqml-homecardqml-libraryh)):
  - **Home** (Guide, or Beam) shows what was played last, every game and the newest media, a row at a time. The
    **Library** shows everything, chosen by what it is or who made it.
  - The d-pad goes card to card, South plays or opens, LB and RB go between the two, and the hints show the
    controller's own glyphs.
  - **The Library** (`library.h`) finds, until the core's index (Phase 2):
    - the QQ games QOR OS carries (`QOR_GAMES`, else `share/qor-os/games`);
    - the person's own QQ projects in Documents;
    - ARQADE's games (nine since Bellwick);
    - video, music and pictures.
  - It remembers what was played, and where QOR Media last stopped, which Prism now takes from QOR Media's reports.
    A game plays in the QQ Player or in ARQADE (`play`), and a film resumes there.
  - `tst_library`, `tst_producthost` and `prism_products` test it, the last by a virtual controller.
  - **Left** for later phases: friends online and what's new in ARQADE (Phase 2, with Social and QOR ID), Steam's
    games, and the core's index.
  - The product host and the Library depend on no product's code, and Prism's suites test them with stand-ins
    (`prism-test-*`), so both stay in the operating system while the products are set aside.
- [ ] From QTOS's Phase 1: evaluate Qt Interface Framework for service code generation and simulation (a QOR record)
- [ ] From QTOS's Phase 1: a Qt Design Studio project for Lumen components

## Alongside the phases · ARQADE's new games

Waits with ARQADE and QQ ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)): the games built so far are at the tag `parked/2026-12-18`,
and this section's full text is in this document at that tag.

## Phase 3 · Boots and plays PC games

*About 2–4 months.* Comes before Phase 2 since 18 December ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)). Exit: the reference
laptop boots QOR OS with its panel at 360 Hz and the television at 60 Hz, and plays a Steam game from the
controller-first Home.

- [ ] First PC Alpha install: branded x86-64 VM boot, Standard offline local-account setup,
  guarded install, then a media-free reboot into authenticated Prism. November 8 proved
  the installer and welcome. Commit `7ee11aa` adds local console account creation, the
  Fedora login handoff and Prism reauthentication. Build the device payload and prove the installed session. [Installer and System Updates acceptance](../image/README.md#pc-alpha-installer-and-system-updates-acceptance)
  sequences Try This PC, the expanded disk preview, optional five-PC Ultimate enrollment
  and automatic signed package delivery after device authorization. QOROS.info tracks the private
  Alpha record and developer starter in a [separate web build](../site/os/README.md).
- [ ] The image on Fedora Atomic with bootc: NVIDIA's open kernel modules for every RTX card, Mesa, the QOR OS layer ([QOR-0004](decisions/QOR-0004-the-base-image-is-fedora-atomic.md), [image/](../image/README.md))
- [ ] Secure Boot with QOR OS's own key; image updates with rollback (`bootc upgrade`, a forced rollback tested)
- [ ] **Prism's own KMS backend** ([QOR-0005](decisions/QOR-0005-every-display-at-its-own-refresh.md)):
  - atomic modesetting and scheduling per output;
  - several GPUs: rendering on one and scanning out on another;
  - each display at its own refresh rate from 60 to 360 Hz;
  - VRR, hotplug and direct scan-out.

  This backend also fixes both outputs appearing on one display.
- [ ] The display acceptance test on the reference laptop and on RTX and Intel desktops: under 1% missed frames per output at its own rate, and input to swap within two refresh periods at p95
- [ ] Steam and Proton inside gamescope, as a Wayland client of Prism; a game mode. Prism already offers
  `zwp_relative_pointer_manager_v1` and `zwp_pointer_constraints_v1`, tested from a hostile client's side
  (`tst_pointercapture`, offscreen); holding the real pointer and unaccelerated motion wait for the KMS backend. Still to
  show: `zwp_linux_dmabuf_v1` on a real graphics card, and gamescope running a Vulkan program in Prism on the RTX 4060
- [ ] greetd with a Prism greeter, flicker-free from the firmware logo
  The full device-layer guard now queries Prism's compiled capabilities instead of
  accepting its filename. Current device builds report authentication unavailable
  and are refused; the real sign-in backend and device-session proof remain open.
- [ ] Touchpad gestures from libinput for the KMS backend
- [ ] Real daemons for every service contract (`qor-netd`, `-btd`, `-powerd`, `-audiod`, `-notifyd`, `-settingsd`) and an xdg-desktop-portal backend with prompts in the trusted layer
- [ ] Games and apps sandboxed (bubblewrap, seccomp, Landlock): the operating-system half of Demiurge's ADR-087

## Phase 2 · Identity and keys

*About 3–6 weeks.* Follows Phase 3 since 18 December ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)). Exit: sign in once and chat in
World, in Prism.

- [ ] The vault as a system service built from the QOR core, outside Prism and every app; Prism draws its approvals in the trusted layer
- [ ] The core's bridge grows (upstream, with tests) from four commands to what the shell needs, with events
- [ ] One QOR ID sign-in at the shell, with offline login
- [ ] Social in the shell: chat, friends and World
- [ ] The Library's index as a system service (the role QTOS planned for its indexing daemon, now `qor-indexd`)
- [ ] Publishing from QQ Studio through the vault service, to the devnet, in test CGT only ([QOR-0006](decisions/QOR-0006-qor-os-1-0-moves-no-money.md)): **waits with QQ** ([QOR-0030](decisions/QOR-0030-bare-metal-first.md))

## Phase 4 · The ecosystem

*Ongoing.* Exit: an outside developer ships a QQ game to QOR OS using only the public
SDK. Items here that need a set-aside part (the SDK, QQ, ARQADE or QOR Media) wait with it
([QOR-0030](decisions/QOR-0030-bare-metal-first.md)) and return by records of their own.

- [x] Record QORSYNC.DEV and approved service subdomains as the public domain
  policy ([QOR-0026](decisions/QOR-0026-qorsync-is-the-public-domain.md)); remove
  retired-host references from checked QOR OS text, enforce the check in hooks/CI,
  and verify GitHub's homepage field. The initial 30 focused domain/GitHub tests
  pass locally; the expanded checks pass in hosted Lint at `0cdae3d`.
- [ ] Complete the corresponding upstream domain work and live verification.
  Source maintenance is in [upstream PR #118](https://github.com/QOR-MATRIX/demiurge-chain/pull/118): Launcher guidance,
  disabled frozen destinations, historical redactions and inert obsolete deployment
  helpers. Vercel confirms apex/`www` assignments and Cloudflare nameservers, but
  the connected account cannot access the assigned project. Social/ARQADE service
  hosts, mail, installed settings and released clients need separate acceptance.
  Automated Vercel preview checks pass; production was not promoted. Upstream
  dependency audits fail, so the PR remains a draft with its gates intact.
  Read-only live checks at 22:33-22:34 UTC confirm the homepage, QOR ID health and
  database/cache readiness, and the RPC's runtime 11 with advancing finalized
  headers. The returned homepage HTML still lacks the exact QOR OS repository
  link; project management access and deployment/client acceptance remain open.


The 13 November owner direction makes developer access across every system an
explicit workstream alongside the native validation gates. Its developer entry
point (`sdk/README.md`) and its routes for apps, assets, services, QQ's agent tools
and the upstream QOR Launcher/DRC-369 boundary are set aside with the SDK, at the
tag `parked/2026-12-18`.

- [x] Offline machine-readable discovery of developer entry points, prerequisites
  and action boundaries, with JSON output for agents and hostile-input tests.
  `tools/dev/developer.py` provides `list`, `show` and `check` for 14 reviewed
  integration areas using Python only. It validates local path existence and
  pinned upstream URL syntax, not installed tools or upstream content. It grants
  no execution rights; the developer guide (`sdk/README.md`) described the contract.
  This increment is integrated on main through `0cdae3d`; the installable SDK and
  runtime integrations remain open.
  Hosted Lint at `0cdae3d` passes 714 tooling tests with 124 platform skips and
  all 63 ARQADE rule tests. All 14 discovery tests also pass on Windows. The full
  local tooling run and all-file hooks were then resource-blocked. The later
  Windows run at `ed3526e` completes all 844 tooling results: 746 pass and 98
  platform-specific cases skip, with at least 3,314 MiB available under the
  unchanged guard. All-file hooks passed before PR #5 merged. These checks do not
  replace native product, sanitizer or isolated-runner acceptance.
  Set aside with the SDK on 18 December ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)).
- [ ] Launcher/DRC-369 and agent integration: first specify and test the required
  read-only core bridge capabilities upstream; then add trusted approval flows for
  authorised mutations. The current bridge has four version/amount commands only.
  Do not use the frozen upstream root SDK or expose keys to an agent.
- [ ] Reproducible app/asset onboarding and end-to-end developer examples, with
  accessible Lumen controls, clear trust prompts and validation for each supported
  host. The installable SDK and device services remain separate deliverables.

- [ ] The public SDK: QOR.Kit, Lumen, the service interfaces and QQ, with a Qt Creator wizard and the simulator
- [ ] The Store and the Market as two stores on shared services ([QOR-0021](decisions/QOR-0021-projects-engines-and-two-stores.md)): the Store's signature decides what installs; whether the chain records who holds a licence is left to the record that chooses the paid model
- [ ] Store stage 2: the developer program and portal, review, privacy-preserving analytics, with no payments ([STORE.md](STORE.md#roadmap))
- [ ] QQ's agent proven: a scene built from a written description with no human edit, recorded with its frames, on
  the creator's own provider key (Demiurge's P3.3, otherwise built before the cut-over)
- [ ] Published QQ games played on ARQADE's website through the WebAssembly QQ Player, each in a sandboxed frame from a
  site of its own (Demiurge's P3.5; the website's part is made in demiurge-chain)
- [ ] QOR Media: Office documents through LibreOffice's engine, its own record first; and pictures beyond Qt's plugins
  (HEIC, AVIF, JPEG XL and camera RAW) (Demiurge's L9.7 and L9.8)
- [ ] The Mesh for distributing games and creations, off until turned on
- [ ] From QTOS's Phases 2 and 4: a browser (Qt WebEngine), HDR, fractional scaling, Quick Look, Stacks and Projects, hero transitions, a Qt-native screen reader, Increase Contrast, translations
- [ ] Paid items, only once [QOR-0006](decisions/QOR-0006-qor-os-1-0-moves-no-money.md)'s conditions are met and a record chooses the model; QQ's side of Demiurge's P3.6 (collectibles and in-game purchases) with them
- [ ] Later than 1.0 ([QOR-0007](decisions/QOR-0007-what-1-0-ships.md)): GNOSIS, Stream, Spatial mode (Qt Quick 3D Xr), on-device intelligence, Continuity

## Alongside the phases · Unreal Engine

Waits with the parts it needs ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)); [QOR-0020](decisions/QOR-0020-unreal-engine-on-qor-os.md)'s
rules still hold, so nothing of the engine enters this repository, the image or an assistant's context. This section's
full text is in this document at the tag `parked/2026-12-18`; Prism's pointer interfaces from its first stage are under Phase 3.

## Alongside the phases · Project workspaces

Waits with QQ, whose Studio held the workspaces ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)). This section's full text is in this
document at the tag `parked/2026-12-18`.

## Alongside the phases · Engines

The engines' adapters wait with the parts they need ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)). This section's full text, with its
table of what had been run, is in this document at the tag `parked/2026-12-18`.

## Alongside the phases · Two stores

[QOR-0021](decisions/QOR-0021-projects-engines-and-two-stores.md), decisions 5 to 8. No money ([QOR-0006](decisions/QOR-0006-qor-os-1-0-moves-no-money.md)).
The Store's engine stays in the operating system. Publishing in stages, creator editions and paid commerce wait with the
parts they need ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)), and so does the first stage's exit, which needs a pack used in a real QQ
project and a finished QQ game. This section's full text is in this document at the tag `parked/2026-12-18`.

- [x] Catalogue format 2, typed per item: kind, store placement and category, stable package identity, entitlement, platform, engine
  and base-game dependencies, licence, provenance, previews; sequence and expiry; `price` refused, and format 1's unchecked `price`
  closed. Unclassified or contradictory listings stay drafts. Hostile cases under `linux-asan`: archive bombs, duplicate and device
  names, executable files in a pack, climbing glTF paths, an older signed copy swapped in, dependency cycles, markup in a licence.
  Installs and removals all or nothing, across a crash. `tst_store_format2` 604 cases under `linux-asan` and 597 under MSVC at
  `811d192`, after an independent review and two rechecks, each check proven by a planted fault
- [x] Explicit views in the query layer, with no fallback between stores; a utility in both stores is one package, installed once;
  turning creator features off keeps what is installed
- [x] A separate demonstration catalogue with a throwaway key, never in a release; today's fixtures not re-signed. Its sample
  game, Ember Climb, moved unchanged to `tests/store/fixtures-demo/source/ember-climb/` on 18 December
  ([QOR-0030](decisions/QOR-0030-bare-metal-first.md))
- [x] The Player Store's pages: find, licence and provenance as plain text, install, update and remove, with refusals said
  plainly, in a demonstration build only (`1892e30`, after an independent review)
- [x] Play, and Store games in the Library, checked rather than scanned: listed from the engine's record, checked whole as each is
  played, started on the scene its `game.json` names; in a demonstration build (`214ca91`). The real QQ Player plays a Store install
  in QQ's own `tst_storegame` (`2fbfc2a`), walled, from the scene its `game.json` names
- [x] The creator-features switch in Settings, off by default and enforced by the engine, and the Creator Store's pages; turning
  it off closes them and keeps what is installed
- [x] QQ Studio's asset library: browse, preview checked bytes, copy into a trusted project with `assets.lock.json`, and
  update without writing over a changed copy. Set aside with QQ ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)); its evidence is in this
  document at the tag `parked/2026-12-18`
- [ ] Publishing in stages: private draft, preview, package checks, a declaration of rights, submission, review,
  publication: **waits** ([QOR-0030](decisions/QOR-0030-bare-metal-first.md))
- [ ] Editable projects in the Creator Store as editions linked to a game, and playable mods where a game allows them:
  **waits** ([QOR-0030](decisions/QOR-0030-bare-metal-first.md))
- [ ] Paid commerce, a separate goal, in its own record: **waits** ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)); nothing is claimed until
  sandbox checkout, entitlement, download, refund and revocation run

## Alongside the phases · Optional apps

Waits with the parts it needs ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)); none was started. The backlog, with the Game Design
Document Studio first, is in this document at the tag `parked/2026-12-18`.

## Alongside the phases · Qonsole device edition

Waits with the parts it needs ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)): Qonsole (`apps/qonsole/`, `tests/qonsole/`) is at the tag
`parked/2026-12-18`, and its Create, edit, Play and Back prototype of 21 November at
`parked/2026-12-18-qonsole-prototype`. This section's full text, with its capability matrix, is in this document at the
tag `parked/2026-12-18`.

## Alongside the phases · Console capture

Proposed ([QOR-0021](decisions/QOR-0021-projects-engines-and-two-stores.md), decision 9), not in 1.0, and waits with the
parts it needs ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)). This section's full text is in this document at the tag `parked/2026-12-18`.

## Alongside the phases · The security bar

[QOR-0018](decisions/QOR-0018-the-security-and-quality-bar.md), from two independent reviews of the trust boundaries on
30 October 2026. What is left of them, with the known limits in [SECURITY.md](../SECURITY.md#known-limits):

- [x] Exploit mitigations on every program, read back in CI; the suites under sanitizers; CI pinned by content; secrets
  and advisories looked for
- [ ] Resolve the pinned core's current dependency advisories upstream before
  expanding Launcher/DRC-369 bridge capabilities. The 13 November on-demand audit
  at `6a4822d` fails with four vulnerability advisories and 13 warnings; upstream
  `74a1014` retains the affected versions. [SECURITY.md](../SECURITY.md#known-limits)
  records the findings and their scope. Review feature/target reachability and
  compatible updates, run upstream tests and a clean audit, then review the QOR
  pin. Do not suppress findings or copy the core into this repository.
  Repair commit `042941c` is pushed in upstream PR #118: local core/host audits
  now report zero vulnerability advisories, retaining 13/23 warnings. Compatible
  chain dependency patches initially remove nine findings. The certificate and
  compression follow-up at `3d71009` passes all 213 hosted chain tests with
  WebAssembly built and reduces the audit to 38 findings and 26 warnings.
  QOR ID and Social each retain one SQLite advisory; stable SQLx also rejects the
  fixed version. The Launcher test helper now uses Cargo's reported executable
  path. Hosted build/test acceptance and the QOR OS pin review remain open.
  At that repair commit, hosted chain format/lints and all 213 workspace tests
  pass with WebAssembly built; QOR ID, Social and ARQADE build/test jobs pass.
  Launcher validation also passes: 245 core tests pass with 10 ignored, and
  109 host tests pass with five ignored, including all four repaired real-spawn
  cases and the new artifact-discovery regression. The two service audits still
  fail, so the upstream repair remains in draft PR #118.
- [x] The repository private, as its documents always said (1 November; it had been public since 27 October, while CI ran on
  the owner's machine)
- On 13 November, GitHub Actions settings were tightened and read back: six reviewed
  action repositories, full commit pins, read-only default tokens and no review
  approval by jobs. Offline regression checks also caught and removed persisted
  credentials in the two platform checkouts. Contribution guidance now records
  exact commands/outcomes and keeps the carried Apache notices. The prepared
  ruleset requires Lint, history scanning and readiness without an administrator
  bypass; the API still refuses installation on this private repository's plan.
  Both registered runners report offline. These controls do not close the isolation
  or release gates below; [CI.md](CI.md#repository-settings-and-recovery) owns setup and recovery.
  Hosted Lint subsequently passes at `3ad8954`, including 691 tooling passes and
  124 platform-specific skips. Qt jobs remain paused; no isolation gate is closed.
- [ ] CI that cannot reach the owner's keys or credentials ([CI.md](CI.md#what-ci-trusts)). Build's workstation jobs fail closed
  until their runner is isolated (pull request #2, merged 1 November 2026), both runners are stopped, and Release readiness fails
  while a required build or test did not run
  - [ ] The Store's keys and their backup off the workstation (the owner's act)
  - [ ] Linux jobs in a distribution of their own, with no Windows drive, no Windows programs and no credentials. `qor-ci` is
    built and its boundary tried ([CI.md](CI.md#an-isolated-place-for-linux-jobs)), but a distribution shares WSL's kernel, and
    any process in one reaches `C:\` through `AF_VSOCK`, so it is not the replacement
  - [ ] Linux jobs in a VM of their own: `tools/ci/isolated-vm.ps1` is written, reviewed and hardened, and tested against
    stand-ins (138 tests, 125 planted faults; [CI.md](CI.md#a-clean-vm-for-linux-jobs-not-yet-made)). Still to do: the owner runs
    Create and Prove at `c9513c6`; a way to start it without elevating each time, by a decision of its own; then Qt's answer, a
    kit, a runner and a clean disk per job
  - [ ] Windows jobs under an account or a virtual machine that cannot reach the owner's profile
  - [ ] The GitHub Apps with workflow access to every repository limited, so that they cannot reach the runners (the owner's act)
- [x] Prism: the bus, the keyboard, the lock screen, what a client's name and title can do, the Store's widgets
  Fresh local command-line checks at `af8fc43` pass 10 simulator/11 device-option Qt cases in each main profile,
  zero failures/skips, verifying device refusal of script/unlock/screenshot/benchmark-only options. Native records,
  unchanged sources/settings and sanitizer instrumentation are verified. The selected core C interface separately passes
  9 normal-profile cases; the sanitizer profile intentionally has no core. Hardening passes 27/25 main-build programs,
  while the pinned Rust dependency warning still fails its guard/overall wrapper. Full OS/Rust and hardware proof remain unrun.
- [x] QQ and QOR Media: what a package can reach, the Studio's trust in a project, the agent's logic; the QQ Player
  walled in by the kernel on Linux; set aside with the products
  ([QOR-0030](decisions/QOR-0030-bare-metal-first.md))
- [ ] The Store's own catalogue in format 2. Format 2 carries a sequence and an expiry, and its checks are done. The first-party
  catalogue of themes and widgets is still format 1, which has neither (needs signing, with Store stage 2)
- [ ] The Player's wall on the owner's Linux machine with a real graphics card: tested so far in software only; **waits
  with QQ** ([QOR-0030](decisions/QOR-0030-bare-metal-first.md))
- [ ] Prism's clipboard: a client sets the selection only when it has the keyboard (needs Prism's own data device, or a
  patch to Qt)
- [ ] Report Qt Remote Objects' decoder (it trusts packet contents) to The Qt Company, under the owner's licence

## Release gates

Nothing is published until all of these hold
([QOR-0008](decisions/QOR-0008-before-a-public-release.md)). They are the
owner's to obtain. This list is their status. [release/](release/README.md)
holds, for each one, who must act, the next step, and what is prepared for
the owner's advisers.

- [ ] The Qt Company's written confirmation of the licence to distribute Qt in a QOR OS image and SDK ([release/QT.md](release/QT.md))
- [ ] Trademark clearance for "QOR OS", QQ and ARQADE ([release/TRADEMARKS.md](release/TRADEMARKS.md)); QQ's and
  ARQADE's wait with the products ([QOR-0030](decisions/QOR-0030-bare-metal-first.md))
- [ ] Terms of Service, a privacy policy, and a legal opinion on rewards, prizes, identity checks, sanctions and age limits ([release/LEGAL.md](release/LEGAL.md))
- [ ] Code-signing certificates and the Secure Boot key ([release/SIGNING.md](release/SIGNING.md))
- [ ] An external security review of the QOR core and the vault service ([release/SECURITY-REVIEW.md](release/SECURITY-REVIEW.md))
- [ ] QOR ID in a second region with offline login; the key exposed on 5 October 2026 replaced ([release/SIGN-IN.md](release/SIGN-IN.md))
- [ ] A public way to report a QOR OS security problem: this private repository's
  form reaches only its members. Demiurge-chain's public private-reporting form
  is enabled; its scope and routing for private QOR OS reports still need an
  explicit published policy before this release gate closes.
- [ ] Every required build and test run and passed on the commit released, as Build's Release readiness says
  (`tools/ci/release_readiness.py`). That includes "Linux: Prism on bare metal on a graphics card, unrelaxed": Prism driving
  the displays itself, with nothing eased ([QOR-0005](decisions/QOR-0005-every-display-at-its-own-refresh.md)), since a run in
  a window or in software proves nothing of that. It took the place of the products' run on a graphics card when they were
  set aside ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)); the products' suites are no longer required. Not yet: Build is paused, and no
  job runs Prism on bare metal

## Release deliverable · The image

The owner's 12 November installer request was one downloadable QOR OS image containing full QOR OS and Q Pi, booting
supported hardware and selecting a compatible edition. With Q Pi set aside, the full device image below is the
deliverable, and the combined image waits with Q Pi. No physical media is to be written without the owner's word.
[Image guidance](../image/README.md) holds the requirements.

### Q Pi development edition

Set aside ([QOR-0025](decisions/QOR-0025-q-pi-development-edition.md), [QOR-0030](decisions/QOR-0030-bare-metal-first.md)): `image/pi/`,
`tests/pi/`, `cmake/QorPiNative.cmake` and the `tools/image/pi_*.py` helpers are at the tag `parked/2026-12-18`, and this
subsection's full text, with its dated native evidence, is in this document at that tag. Q Pi had been on hold since
19 November, with no device or media write authorized; none occurred.

### Full device image

[QOR-0021](decisions/QOR-0021-projects-engines-and-two-stores.md), decision 12. **No accepted release image yet.**
[image/](../image/README.md) assembles the branding layer and explicit device recipe.
The earlier private Fedora bootc/QEMU proof passes stock installation,
media-detached first run and persistence through two installed reboots. Its image
and compiler are clean `feed626`; the bounded host launcher has separate checksum
provenance. All five actual VM phases exit 0 across preserved resource interruptions,
with four distinct installation/installed boot IDs and no reset of the installed disk.
Review/Cancel and a separate corrupt-payload refusal preserve their complete test disks.
The agent permits four operations and disables 39 others. Agent-triggered reboots
are proved. Actual frontend reboot tests on 8 November failed after installation.
Diagnostics identify bootc's retained storage mount; targeted cleanup makes the
unchanged guard and actual button succeed. The local backend now confines mounts
to its supervised process and checks target inactivity before completion. A separate
loop-node correction retains refusal of writable backing. The fresh clean `66df3f7`
image and same-revision compiler now pass stock installation and the actual UI reboot
on a new 8-GiB disk without manual cleanup or debug overrides. Two installed boots
without media prove welcome changes from pending to complete, then retains that
record before the next welcome; all three native VM phases exit 0 with three distinct
boot IDs. The final verifier accepts the evidence in
`build/vm-ui-reboot-2026-11-08/isolated-ui-proof/`; the earlier proof and failures
remain separate and unchanged. Both new image branches pass
14 bootc checks with zero warnings and one skipped. The lab excludes the full
desktop, products and authentication, and clears no hardware or release gate.
Calamares is an inactive native Qt framework candidate under
[QOR-0023](decisions/QOR-0023-installation-uses-proven-backends.md); its disk/deployment backend is not integrated.
QOR OS is not ready to ship because its desktop applications compile.

- **Who:** the lead engineer builds it. The owner gives the hardware and says when anything is published.
- **Depends on:** Phase 1's amended exit first ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)); Phase 3's KMS backend and sandbox; an isolated build path; a key for Secure
  Boot; The Qt Company's letter before anything is distributed.
- **Accepted when:** a reproducible build with its inputs recorded; it boots on the declared reference hardware; it installs; an update
  applies and a deliberately broken one rolls back; recovery works from a failed boot; and the core journeys pass on that image.

## History: QTOS phases

QOR OS carries QTOS's work. QTOS's own phases ended where QOR OS began:

- **Phase 0 · Foundations: complete (v0.1.0, 23 October 2026).**
  - Lumen tokens, `Theme`, `Spring`, SDF `Surface`, `Glass` and `Backdrop`.
  - The Lumen controls style and `QStyle`, and the platform theme.
  - Service contracts, the simulator, `qor-simd` and `qorctl`.
  - The whole shell in simulation, and six apps.
  - The benchmark, the tests and CI.
- **Phase 1 · Nested Prism: complete except three items.**
  - **Done:**
    - Prism nested on Linux and WSLg with real clients;
    - client windows (configure, decorations, moves and resizes, popups,
      activation) and Spaces for client windows;
    - the controller interface and real audio;
    - Wayland extensions (fractional-scale, cursor-shape, presentation-time,
      idle-inhibit);
    - three-finger gestures and several displays;
    - the Store's stage 1.
  - **Carried into QOR OS:**
    - the decision gate, deferred by QOR-0005;
    - the Qt Interface Framework evaluation and the Design Studio project,
      now in Phase 1 above.
- **Phases 2 to 5** are folded into the phases above:
  - the bootable image and the KMS backend into Phase 3;
  - the platform daemons and sandbox into Phase 3;
  - the premium and ecosystem items into Phase 4.

  The Yocto plan was replaced by QOR-0004.

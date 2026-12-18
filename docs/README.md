# QOR OS documentation

The current entry points and references. The records and drafts indexed by the
decision and release indexes below are included; their dates and statuses still
apply. A document not indexed here is not current.
[`../AGENTS.md`](../AGENTS.md) says how they are kept true.

| Document | Read it to… |
|----------|-------------|
| [PC Alpha evidence matrix](../site/os/content/en/alpha/compatibility.md) | compare features, revisions, platforms, evidence, dependencies and next gates; this same guide is served at /compatibility |
| [../OWNER.md](../OWNER.md) | see where QOR OS stands, on one page |
| [QOROS.info site guide](../site/os/README.md) | run the OS website locally and review the public artifact, identity, licensing and private storage boundaries |
| [../README.md](../README.md) | enter the project and distinguish its targets from verified builds |
| [../AGENTS.md](../AGENTS.md), [../CLAUDE.md](../CLAUDE.md) | follow the project instructions; preserved independently of status updates |
| [../CONTRIBUTING.md](../CONTRIBUTING.md), [../CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md), [pull-request template](../.github/PULL_REQUEST_TEMPLATE.md) | follow contribution and review practice |
| [../SECURITY.md](../SECURITY.md) | report vulnerabilities and understand known security limits |
| [../CHANGELOG.md](../CHANGELOG.md) | read unreleased changes and dated history, not infer a release or current test pass |
| [../THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md), [../LICENSE](../LICENSE) | read attribution and repository licensing; these do not prove a target-kit entitlement |
| [../VISION.md](../VISION.md) | understand what QOR OS is and where it is going |
| [ROADMAP.md](ROADMAP.md) | see what is done, what is next, and the release gates |
| [release/](release/README.md) | act on each release gate: who must act, the next step, and the drafts for the owner's advisers (Qt, trademarks, terms and privacy, signing, the security review, sign-in) |
| [decisions/](decisions/README.md) | read why decisions were made (QOR, QTOS and Demiurge records); propose new ones. [QOR-0030](decisions/QOR-0030-bare-metal-first.md) says what the working tree holds and what is set aside |
| [UPSTREAM.md](UPSTREAM.md) | know what QOR OS shares with demiurge-chain (the one look and the QOR core's pin) and how it moves |
| [ARCHITECTURE.md](ARCHITECTURE.md) | understand how the code is organised and how the pieces talk |
| [BUILDING.md](BUILDING.md) | set up the toolchain, build, run, deploy and troubleshoot |
| [../image/README.md](../image/README.md) | the Fedora image recipe and private VM lab, with their evidence and remaining gates; no media write is currently approved |
| [DEVELOPMENT.md](DEVELOPMENT.md) | follow conventions, use recipes (add a service, app or control), debug |
| [CI.md](CI.md) | understand paused Qt jobs, isolated-runner prerequisites and the checks CI is configured to require |
| [HOSTING.md](HOSTING.md) | verify the QOR OS repository, existing QOR Vercel project, build settings and canonical domain |
| [../site/README.md](../site/README.md), [../site/AGENTS.md](../site/AGENTS.md) | develop and validate the canonical homepage and preserve its source and privacy boundaries |
| [design/LUMEN.md](design/LUMEN.md) | apply the Lumen design language correctly |
| [design/tokens.md](design/tokens.md) | look up exact Lumen token values (generated) |
| [design/SHELL.md](design/SHELL.md) | know exactly how each shell surface behaves; keyboard reference |
| [SERVICES.md](SERVICES.md) | use or change service contracts; scenarios; `qorctl` |
| [AUDIO.md](AUDIO.md) | use the audio engine and the audio-reactive interface |
| [CONTROLLERS.md](CONTROLLERS.md) | use game controllers and the controller interface |
| [STORE.md](STORE.md) | publish to and verify the signed Store |
| [QT-MODULES.md](QT-MODULES.md) | see every Qt module and tool and its role in QOR OS |
| [PERFORMANCE.md](PERFORMANCE.md) | check budgets, measure frame pacing, keep the shell fast |

Subsystem entry points are also current references: [apps](../apps/README.md),
[Kit](../kit/README.md), [Prism](../prism/README.md),
[platform](../platform/README.md), [services](../services/README.md),
[simulator](../sim/README.md), [tools](../tools/README.md) and
[tests](../tests/README.md). Image inputs are described by the image guide,
including [installer attribution](../image/installer/ATTRIBUTION.md).

QQ, ARQADE, QOR Media, Qonsole, Q Pi and the SDK, with their own READMEs, are set
aside at the tag `parked/2026-12-18`
([QOR-0030](decisions/QOR-0030-bare-metal-first.md)). Their documents there are
not current; where they and this repository disagree on what is planned,
[ROADMAP.md](ROADMAP.md) wins.

## Dates, handoffs and evidence

`OWNER.md` is the current session handoff and `ROADMAP.md` the only status and
release-gate list. Decision records retain their original decisions; the decision
index identifies proposals and supersession. `VISION.md` describes intended
architecture. The release pack preserves dated research and draft correspondence;
it does not establish current vendor terms, legal clearance or permission to act.

Ignored `build/` records are local, dated evidence, unavailable in a fresh clone.
Preserve original failures, hashes, patches and logs. Their old resume instructions,
permissions, resource snapshots and Git status are historical, even when a file
says "current" or "final". Reconcile them against today's tree and authorisation.
Do not add their test counts together when runs overlap, or transfer acceptance
between fixtures, Windows, WSL, native ARM64, a VM image and physical hardware.

The 10 November reconciliation inventory and link/receipt checks are under
`build/docs-audit-2026-11-10/review-01/`; these are audit evidence, not another
roadmap. The accepted private VM result in [the image guide](../image/README.md)
remains scoped to its recorded x86-64 image/revision; it is not full
device-session acceptance.

`design/tokens.json` is Demiurge's one look, copied from demiurge-chain and mapped onto Lumen's roles. Lumen's own tokens are `kit/tokens/lumen.tokens.json`, documented in
`design/tokens.md`.

Screenshots in [`images/`](images/) are produced by
`tools/screenshots/capture.ps1`. Regenerate them when the UI changes.

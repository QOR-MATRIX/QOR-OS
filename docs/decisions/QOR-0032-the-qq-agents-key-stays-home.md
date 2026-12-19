# QOR-0032: One exception to the pause: QQ Studio's agent key stays home

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** the owner
- **Relates to:** makes one exception to [QOR-0031](QOR-0031-qq-rebuilt-without-qt.md)
  (the pause of QOR OS and Qt work); keeps [QOR-0011](QOR-0011-the-creators-provider-key-in-the-secret-service.md)
  (the creator's provider key in the platform keychain) and
  [QOR-0018](QOR-0018-the-security-and-quality-bar.md) (the security bar)

## Context

- QQ Studio's agent sends the creator's own Anthropic key, read from the system
  keychain, to Anthropic's Messages API. Two environment settings let its checks
  run without a key or a bill:
  - `QQ_ANTHROPIC_URL` points the agent at a stand-in server;
  - `QQ_KEYCHAIN_TARGET` names a test credential.
- At the tag `parked/2026-12-18`, both were honoured in every build:
  - the URL for any https server;
  - the credential for any name.

  So whoever could set Studio's environment could have the creator's key sent to a
  server of theirs, or have the agent read another of the person's Windows
  credentials and send it as the key. `SECURITY.md` listed this as a known
  limit. QQ's analysis of the Qt editor (`docs/research/qq-studio-analysis.md` in
  `QOR-MATRIX/qq`) raised it again.
- QOR-0031 paused all work on QOR OS and with Qt. On 19 December 2026 the owner
  asked for this one fix in the parked editor, and for nothing else.

## Decision

1. **This fix is the only exception to the pause.** It is made on the branch
   `fix/qq-agent-key-settings`, cut from `parked/full-tree-2026-12-18`. The tag
   `parked/2026-12-18` stays as it was. Everything else on the Qt editor stays
   paused.
2. **`QQ_ANTHROPIC_URL` is honoured only for a loopback address**, written as a
   number (127.x.x.x or ::1), over http or https, with no user in it. A name such as
   `localhost`, which something else could resolve, is not honoured. Any other
   value is ignored, and the key goes only to Anthropic's own endpoint.
3. **`QQ_KEYCHAIN_TARGET` is honoured only for QQ Studio's own test keys**:
   `QQ Studio test key N` and `QQ Studio workspace test key`, the forms the checks
   already use. Any other value is ignored, and the creator's own credential is
   read.
4. `tst_agent` gains a check of both rules. `SECURITY.md` and the changelog say
   what changed.

## Consequences

- **The change was not built or run.** Qt is no longer on the owner's machine,
  so it has not been compiled. It is reviewed source only.
- **Builds made before this change still have the gap.** Copies of QQ Studio
  built earlier remain on the owner's machine (one installed under
  `%LOCALAPPDATA%\qq-studio`, two under `build/`) and keep the old behaviour. Not
  running them closes the gap. Removing the credential "QQ Studio/Anthropic API
  key" from Windows Credential Manager, or revoking the key in Anthropic's
  console, closes it even if one is run.
- QQ's rebuild without Qt inherits the rule. Test-only settings stay out of
  release builds, and the key is held in memory that is wiped after use.
- A later record resumes QOR OS; this one does not.

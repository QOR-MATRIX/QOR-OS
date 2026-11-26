# Launcher Core offline validation on Windows x64

26 November 2026. Both frozen Cargo metadata commands exited 0 on the Dell.
The private validation copy used the Launcher host from `15d4766` and the Core
tree matching pin `6a4822d`, with the private session-status candidate applied.
The two lockfiles retained their recorded hashes. The private cache contained
1,080 checksum-verified crate archives.

| Manifest | Windows x64 metadata result |
| --- | --- |
| Launcher Core | 355 packages with default features disabled and `identity` enabled. That feature also enables `net`. |
| Launcher host | 863 packages. The normal Core dependency requests `net,desktop`. The development dependency additionally requests `testing`. |

The earlier host probe acquired the project coordinator. Available memory stayed
above the 3,072 MiB floor across 30 resident samples, with a minimum of 5,089 MiB
rounded down. The watchdog stopped its own timed canary and the coordinator
released the slot. These measurements apply to that host run only.

## Guest qualification

The read-only Hyper-V inventory returned a permission denial. The other local
registration records reviewed did not identify a Windows guest approved for
Launcher validation. The project's documented CI guest targets Linux.
Guest toolchain, isolation, input transfer and resident headroom remain
unverified. No project compilation or fixture execution occurred.

## Next guest run

An operator must identify an approved disposable Windows x64 guest and its
offline input-transfer method. Verify guest-local Rust 1.98.1 for MSVC x64,
MSVC 14.44.35207 and SDK 10.0.22621.0. Verify networking, shared folders,
clipboard and host credential access are disabled. Transfer only the reviewed
source, lockfiles, verified dependencies and synthetic fixtures. Recheck their
hashes inside the guest. Reacquire the coordinator, recheck sustained headroom
with the guest resident and keep the live watchdog active.

Run these commands serially from the transferred source root with a guest-local
private Cargo home and a fresh target directory. Both commands are pending.

```powershell
cargo +1.98.1 check --manifest-path tools/qor-launcher/core/Cargo.toml --offline --locked --no-default-features --features identity --lib --target-dir validation-target/core
cargo +1.98.1 test --manifest-path tools/qor-launcher/core/Cargo.toml --offline --locked --no-default-features --features identity --lib --target-dir validation-target/core identity::offline_validation:: -- --test-threads=1
```

Source review matched all eight test names to the private case list. Require both
exit codes, each expected name reported as passed, and a summary of eight passed,
zero failed and zero ignored. The fixtures exercise local status, switching,
logout, expiry, owner leases and shared refresh using synthetic state. Successful
refresh waiters use a seeded completion. Live authentication and the successful
refresh request remain outside this evidence.

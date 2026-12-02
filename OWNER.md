# Where QOR OS stands

**2 December 2026 · private PC Alpha.** The next OS gate is an offline installation that opens Prism under the local account created during setup. The November 8 virtual machine reached first-run welcome and retained its completion across a reboot. Source `7ee11aa` added local account setup and password verification. A newer private builder-input image at `74c0f05` passed complete 159-file readback. It provides the inputs for composing the device image. A login-enabled installer, authenticated desktop, input and persistence still need an observed run.

The approved Dell procedure requires 6,400 MiB of available host memory before allocating the builder and 3,072 MiB while it runs. The builder and installer tests use independent, offline virtual disks. Physical PC qualification, updates and rollback follow separately. [Image acceptance](image/README.md#pc-alpha-installer-and-system-updates-acceptance)

QOROS.info serves the OS website and browser preview. A reviewer used the keyboard to open `Welcome to Prism.txt` from the Shelf in private website candidate `b4b4e2a`. At a width of 320 CSS pixels, the reviewer confirmed that Escape closed the compatibility page’s menu and returned focus to Menu. The [automated tests](site/os/browser/public.spec.ts) for both interactions and the visual review are pending.

QORSYNC.DEV remains the developer and ecosystem connector. The account endpoint is closed pending service integration. The trusted Launcher publisher and eight Windows fixtures remain open. Every row in the [PC Alpha evidence matrix](site/os/content/en/alpha/compatibility.md) names its platform, proof and next gate. The [roadmap](docs/ROADMAP.md) retains the longer-term product decisions.

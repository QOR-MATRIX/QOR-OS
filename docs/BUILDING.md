# Building and running QOR OS

Use Python 3.12 or later for repository tooling, matching the hosted CI baseline.

The CMake presets below build QOR OS: the Kit, services, shell, apps,
compositor, tools, and the QOR core from demiurge-chain at its pinned commit.

The products (QQ, ARQADE and QOR Media), Qonsole, Q Pi and the SDK are set aside
by [QOR-0030](decisions/QOR-0030-bare-metal-first.md) until QOR OS boots and runs
on bare metal. They are kept whole at the tag `parked/2026-12-18`, with the parts
of this guide that built and tested them ([§6](#6-the-products-qq-arqade-qor-media)).
The [PC Alpha evidence matrix](../site/os/content/en/alpha/compatibility.md) distinguishes local fixtures from the installed Standard login test.

Normal shell builds check the approved startup rendering against its original logo
sources. The optional `qor_boot_payload` target stages the image's branding files
inside this checkout's `build/`; it does not build a bootable image, install a theme
on the host or regenerate an initramfs. Commands and remaining boot evidence are in
[image/README.md](../image/README.md#branding-the-startup-stages).

`qor-setup`, `tst_setup` and `qor_setup_qmllint` build and check the private first-run
app. Simulator builds expose development captures; device builds omit those options.
`qor-setup --build-capabilities` reports that distinction without graphics or user-state
access. `qor_image_payload` stages 25 checked image-data files under `build/image-payload`;
it refuses different existing content. Use a fresh output folder for changed inputs.
The data-only Containerfile can verify packaging with existing Docker; the device recipe
needs a separately approved existing device base and runtime. Neither is an installer ISO.
Exact commands and missing prerequisites are in [image/README.md](../image/README.md).

The private disposable-VM work is separate from that data target and the full
device recipe. `tools/image/build_vm_probe.py` builds an explicitly incomplete
UEFI live-display ISO from an exact local tooling image and a host-built runtime;
`tools/image/vmguard.py` and `vmrun.py` constrain its disposable raw disk and
private firmware variables. The opt-in Linux-only `QOR_BUILD_VM_INSTALLER`
requires `QOR_BUILD_SIMULATOR=OFF`; it is development work, not a readiness flag.
The earlier clean `feed626` image and its same-revision runtime pass actual stock
installation, media-free welcome and persistence through two installed reboots.
The host launcher is recorded separately by checksum; its QEMU main-loop I/O
pool is limited to four workers within the unchanged 64-task container bound.
Normal review/Cancel preserves the entire 16-GiB disk hash, and a separate
corrupt-payload image is refused without changing its test disk. Retry stays disabled.
SELinux pairs the existing `install_exec_t` executable label with the service's
`install_t` process domain. The packed executable label and unit are checked;
normal installation succeeds with enforcement enabled. The five actual VM phases
exit 0 across preserved resource interruptions, without resetting the installed disk.
That persistence sequence uses the restricted guest agent. Fresh actual UI reboot
tests on feed626 and 5b7d321 failed after successful installation. A diagnostic found
bootc's storage bind mount still active after exit 0; removing that confirmed mount
makes the unchanged strict guard and real reboot button succeed. The local backend
now runs bootc in a private mount namespace (a process-local filesystem view) and
requires the strict guard again before reporting completion. The separate collector
correction distinguishes unconfigured loop nodes from backed storage. The fresh clean
`66df3f7` image and same-revision compiler now pass the normal route on a new 8-GiB
disk: stock installation, actual UI reboot, media-free welcome completion and one
installed reboot retaining that record. All three native VM phases exit 0 with three
distinct boot IDs, without manual cleanup or debug overrides. The final verifier
accepts `build/vm-ui-reboot-2026-11-08/isolated-ui-proof/accepted-isolated-ui-proof.json`;
the earlier `feed626` proof and both failed UI attempts remain separate and unchanged.
The installation candidate requires a clean source revision and a fresh runtime
from that same revision. Every referenced offline OCI (content-addressed container
image) blob is checked on read-only media before stock bootc can write the assigned
disk. Virtual-port readiness starts the services; existing disk and RPC guards remain.
The limited welcome uses a locked local test account and supplies neither QOR ID
authentication nor the full desktop. Diagnostic overrides establish only their
explicitly recorded scope.
The full device-layer check additionally probes both `qor-setup --build-capabilities`
and `prism --build-capabilities`; a file named `prism` is insufficient. Prism's query
runs before graphics, audio, services or user state are initialised and reports its
compiled simulator mode and authentication availability. Current device builds
report `development:false, authentication:false`: the real authentication backend
and service daemons remain unfinished, so the full device layer is refused. The
structural test's future authenticated contract is an inert fixture, not a working
sign-in or device-session result. Missing probes, unknown fields and numeric values
in place of capability booleans are also refused.
Run the Windows lab memory preflight before its runtime/image pipeline:
`python tools/image/vm_resources.py`. Image phases and VM launch also check
the 3-GiB available-RAM budget and refuse to start below it. This is a read-only
resource check, with no process stopping, host setting change or retry loop.
See the [VM lab boundaries](../image/README.md#private-disposable-vm-lab),
including the accepted private evidence and remaining device/release gates. Do not install a
Qt kit in the VM or run an image/partitioning command against workstation disks.

### Q Pi preparation

Q Pi, the Pi 5 development edition, is set aside by
[QOR-0030](decisions/QOR-0030-bare-metal-first.md). Its builder access, native
QQ and QOR Media runs, ARM64 kit and preflight checks, payload audit and headless
first-boot helpers (`tools/image/pi_*.py`) were described here from 10 to
16 November; that text is in this guide at the tag `parked/2026-12-18`, and
[CHANGELOG.md](../CHANGELOG.md) keeps the history. No target write is approved.

Three dated results from that builder concern the operating system itself
and are kept:

The 12 November Prism snapshot built serially with warnings as errors, hardening
and the native 16-KiB gate. A test-only correction explicitly activates a second
client through the Shelf path instead of assuming it may steal focus. Corrected
Release passes all seven selected headless suites without skips; 11 programs
pass hardening/layout checks and Release QML lint has zero warnings. Native
ASan/UBSan also passes the same seven suites without skips or sanitizer diagnostics;
all 11 sanitizer programs pass hardening/layout checks and their instrumentation
is verified. The existing preset disables leak checking. Both configurations
exclude the QOR core. Evidence, exact source overlay and initial failures:
`build/q-pi-connect-2026-11-12/session-01/`.

On 13 November the pinned core and Corrosion fetches configured through
`ci-linux` in a separate native cache with the existing Pi kit/page gate.
Rust 1.98.1 built the core's `desktop` features serially with its Cargo.lock
unchanged. `tst_qorcore` passes nine Qt Test results without failures/skips;
the executable passes hardening and ARM64/16-KiB checks. Tests use private
HOME/XDG/TMP paths and disconnected buses/audio. The `proc-macro-error2` 2.0.1
future-compatibility warning remains, and only the core bridge target was built.
Full native OS/product and warning-free acceptance remain open. Qt helpers
exited naturally and the original coordinator returned cleanly. Receipts:
`build/development-2026-11-13/session-01/native-core-20261113/`.

The later 13 November continuation built the complete core-enabled development
configuration in that cache. After correcting missing `linux-arm64` metadata in
the signed demonstration fixtures, all 27 non-GPU suites pass without failures
or skips. Hardening passes 42 programs; 44 linked executables/libraries pass the
ARM64/16-KiB layout check; QML lint has zero warnings. The generated Corrosion
linker-library probe's relocatable object is not a product executable; the first
artifact-selection harness mistakenly selected it, and that failed receipt is
retained. The same session's QQ results are in this guide at the tag
`parked/2026-12-18`. These results retain the Rust dependency warning and do not
close graphics or image gates.
Commands, source overlay and original failures:
`build/development-2026-11-13/session-02/`.

### Host memory before heavy jobs

Check Windows headroom with WSL already resident before admitting a WSL heavy
job. A cold-host snapshot does not budget WSL startup. A 10 November read-only
startup observation fell from 3,577 MiB to 1,419 MiB available without a compiler;
the separate monitored metadata attempt was stopped at 1,189 MiB. No QOR build
worker was available to reclaim. Do not reduce the floor or manage unrelated
services: free host memory outside this workflow or use another qualified builder.

The 12 November Prism continuation measured process private resident memory and
WSL cache use before reclamation. Clean guest page-cache reclamation admitted a
build, but subsequent host pressure stopped it at 2,956 MiB. A stricter temporary
`MemoryHigh=268435456` threshold on only the next owned scope, retaining its
1-GiB hard limit and the original Windows lock/3,072-MiB floor, still stopped at
3,060 MiB. Idle Search/Widgets working sets were then trimmed after process
identity, visibility and CPU checks. ChatGPT, the call, editors and active work
were excluded. These bounded actions are recorded in
`build/prism-boundary-2026-11-12/session-02/`; they are not automatic build steps
or an instruction to repeat cache trimming. MemoryHigh constrains the owned job,
not all WSL memory; a transient cold-host margin does not permit another build.
The subsequent `session-03/` held a lightweight guest observer resident throughout
a 30-second post-reclamation admission check. Even this admitted continuation
fell from about 3,519 MiB at submission to a 3,008-MiB guard stop while compiling.
Budget working headroom beyond the floor and preserve the incremental cache;
passing an idle admission observation does not guarantee a complete build.

The owner's separately authorised service/resource review is recorded in
`build/prism-resource-2026-11-12/session-01/`. Google Play Games Services was the
only confirmed stop candidate (about 26 MiB); the non-elevated session could not
open it for stopping, so no service/application stopped. Clean guest-cache
reclamation produced 3,860–4,067 MiB during an observer-resident 30-second check,
but the actual validation scope hit 2,869 MiB before admission and was stopped.
No compiler/test ran. Keep a lightweight observer alive through the transition
to the actual worker and qualify that worker before submitting a job; do not
treat the earlier idle measurement as permission. The 203-MiB measured deficit
only reaches admission, without compiler margin. This is a bounded maintenance
receipt, not a new automatic service-management or cache-reclamation build step.

On native Linux, the memory check in `tools/image/vm_resources.py` uses the
kernel's `MemAvailable` estimate and
visible cgroup v2 memory limits, including ancestor limits. Controller metadata
determines where memory counters exist; the stock Pi advertises no memory
controller and therefore uses host available memory. Missing advertised counters,
malformed/changing topology and hidden/nonstandard roots remain blockers. WSL
memory is not a Windows host-memory observation; the Windows guard is still
required there. The probe changes no limit and reclaims no memory.

## 1. Prerequisites

### Windows (primary development platform)

QQ's 14 and 15 November Windows build results, in `build/ci-products/qq`, are in
this guide at the tag `parked/2026-12-18`.

| Tool | Version | Notes |
|------|---------|-------|
| Qt | **6.12.0**, kit `msvc2022_64` | Commercial install via Qt Maintenance Tool (see module list below) |
| Visual Studio 2022 or Build Tools | 17.14+ | Workload "Desktop development with C++" (MSVC v143, Windows SDK) |
| CMake | 3.27+ | Bundled with Qt: `C:\Qt\Tools\CMake_64` |
| Ninja | any recent | Bundled with Qt: `C:\Qt\Tools\Ninja` |
| Python | 3.10+ | Token generator, tests, tooling |
| Git | 2.40+ | |
| Rust | 1.91+ (1.98.1 in CI), from [rustup](https://rustup.rs) | The QOR core (`core/`), built by `cargo` through Corrosion |

### Required Qt modules

Install these for the `MSVC 2022 64-bit` kit in the Qt Maintenance Tool
(`C:\Qt\MaintenanceTool.exe` → Add or remove components → Qt 6.12.0):

| Component | Installer package | Needed for |
|-----------|-------------------|------------|
| Qt 6.12.0 MSVC 2022 64-bit | `qt.qt6.6120.win64_msvc2022_64` | Core, Gui, Qml, Quick, Quick Controls, Quick Effects, Quick Shapes, Svg, Test, Widgets |
| Qt Shader Tools | `qt.qt6.6120.addons.qtshadertools` | `qt_add_shaders` (`.frag` → `.qsb`) |
| Qt Remote Objects | `qt.qt6.6120.addons.qtremoteobjects` | Service IPC, `repc` |
| Qt Graphs | `qt.qt6.6120.addons.qtgraphs` | Monitor app |
| Qt Image Formats | `qt.qt6.6120.addons.qtimageformats` | WebP screenshots |
| Qt Quick Compiler extensions | `qt.qt6.6120.addons.qtqmlscriptcompiler` | `qmlsc` ahead-of-time QML compilation (commercial) |
| Qt Task Tree (TP) | `qt.qt6.6120.addons.qttasktree` | Dependency of Qt's own QML asset-downloader plugin; without it CMake prints a warning at configure time |

The OS also needs **Qt Multimedia** (`qt.qt6.6120.addons.qtmultimedia`), for the
audio engine, and **Qt Network**, for the shell, the simulator and the Store.

The products set aside by QOR-0030 needed Qt Quick 3D with Quick 3D Physics,
Qt Spatial Audio, Qt PDF and, for the QQ Player in a browser, Qt for WebAssembly.
[`.github/qt-packages.json`](../.github/qt-packages.json) still lists Quick 3D,
Quick 3D Physics and Qt PDF, so `tools/ci/install_qt.py` still installs them.

Recommended for upcoming phases (see [QT-MODULES.md](QT-MODULES.md)): Qt Quick
Timeline, Qt Lottie, Qt Virtual Keyboard, Qt WebEngine, Qt Positioning, Qt
TextToSpeech.

`cmake/QorLocateQt.cmake` finds Qt automatically, in this order:
`Qt6_DIR`/`CMAKE_PREFIX_PATH` from your IDE kit, the `QOR_QT_DIR`
environment variable, then `C:\Qt\6.12.0\msvc2022_64`.

### Linux

Qt 6.12.0 `gcc_64` with the same modules (plus **Qt Wayland Compositor** to
build `prism`), GCC 13+ or Clang 17+, CMake 3.27+, Ninja, and the
OpenGL/EGL/xkbcommon development packages:

```bash
sudo apt-get install ninja-build libgl1-mesa-dev libegl1-mesa-dev libxkbcommon-dev \
  libfontconfig1-dev libfreetype-dev libwayland-dev libpulse0 libssl-dev libdbus-1-dev pkg-config
```

`libpulse0` is needed by Qt Multimedia (the audio engine); desktops running
PipeWire are used through it automatically. `libssl-dev` (OpenSSL 3's
libcrypto) verifies Store signatures; Windows uses CNG instead.
`libdbus-1-dev` is for the QOR core, whose keychain uses the Secret Service.
Rust comes from rustup.

### Linux on WSL2 (Windows workstation)

WSL2 with WSLg is the quickest way to work on the Linux-only parts (`prism`,
the platform plugins) from a Windows machine. It is verified on Ubuntu 26.04
with GCC 15 and CMake 4.2.

```bash
# 1. Build dependencies, plus Weston's demo clients for testing Prism:
sudo apt-get install build-essential cmake ninja-build git python3 pkg-config \
  libgl1-mesa-dev libegl1-mesa-dev libgles-dev libdrm-dev libgbm-dev libvulkan-dev \
  libxkbcommon-dev libxkbcommon-x11-dev libfontconfig1-dev libfreetype-dev libdbus-1-3 \
  libwayland-dev wayland-protocols libinput-dev libxcb-cursor0 libpulse0 libssl-dev weston \
  libdbus-1-dev
#    and Rust, for the QOR core:
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --profile minimal --default-toolchain 1.98.1

# 2. The commercial Qt kit, unattended. This reuses the Qt Account sign-in
#    from Windows. Copy it once and keep it private:
install -D -m 600 "/mnt/c/Users/<you>/AppData/Roaming/Qt/qtaccount.ini" ~/.local/share/Qt/qtaccount.ini
python3 /mnt/x/path/to/qor-os/tools/ci/install_qt.py --platform linux --root ~/Qt

# 3. Build the Windows checkout from WSL into the Linux filesystem (fast I/O).
#    Turn .qmlls.ini generation off so the Windows editor setup is untouched:
export PATH=$HOME/.cargo/bin:$PATH
cmake -S /mnt/x/path/to/qor-os -B ~/qor-build/linux-release --preset linux-release \
  -DQT_QML_GENERATE_QMLLS_INI=OFF
cmake --build ~/qor-build/linux-release
ctest --test-dir ~/qor-build/linux-release        # GPU suites run on WSLg too
```

On Linux the executables sit in their target directories, for example
`prism/qor-shell`, `prism/compositor/prism` and `platform/lumen-widgets-gallery`.

### Linux on a machine of its own (Fedora on an external SSD)

WSL has no GPU QOR OS may use and no controllers, so Phase 1's exit, Prism
with Lumen, Home and the system applications on native Linux with a DualSense
and sound ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)), needs Linux on
real hardware. The way that leaves Windows untouched is Fedora
Workstation on an external SSD, started from the laptop's boot menu.
[QOR-0004](decisions/QOR-0004-the-base-image-is-fedora-atomic.md) builds the
image on Fedora too.

**What it takes:** an SSD of 500 GB or more on a USB-C port of 10 Gbit/s or
faster (an NVMe drive in an enclosure, or a portable SSD), and a USB stick of
8 GB or more for the installer. Everything on both is erased.

1. **Before anything, in Windows:** if the internal drive uses BitLocker,
   save its recovery key (Control Panel → BitLocker Drive Encryption → Back
   up your recovery key), in case the firmware's boot menu makes Windows ask
   for it. Leave Secure Boot on: the steps below sign the NVIDIA driver for
   it.
2. **The installer:** write Fedora Workstation's current release to the USB
   stick with Fedora Media Writer (from fedoraproject.org).
3. **Install:** plug in both, restart, press **F12** at the Dell logo, and
   start the USB stick. Choose to install Fedora, and as its destination choose
   **only the external SSD**, erased whole. Check that the laptop's own drive
   is not selected: it holds Windows. Turn on disk encryption: the key that
   signs the NVIDIA driver, and later your Qt Account sign-in, live on this
   disk.
4. **Starting it:** Fedora puts its boot files on the SSD. With the SSD
   plugged in, F12 at the Dell logo lists it; without it, the laptop starts
   Windows as before. If the firmware puts Fedora first, move Windows Boot
   Manager back to the top in its boot sequence.
5. **First start:** finish GNOME's setup, then in a terminal:

   ```bash
   sudo dnf upgrade --refresh -y && systemctl reboot
   sudo dnf install -y gh git && gh auth login     # the private repository
   gh repo clone QOR-MATRIX/qor-os ~/qor-os && cd ~/qor-os
   tools/dev/setup-fedora.sh
   ```

`tools/dev/setup-fedora.sh` does the rest, one step at a time, each safe to
run again (`tools/dev/setup-fedora.sh check` shows what is in place):

- **packages:** the build tools and libraries, named by what pkg-config
  looks for, plus `dbus-daemon`, `python3-dbus` and `python3-gobject`, which
  the products' hidden test runs used.
- **nvidia:** RPM Fusion's driver (`akmod-nvidia`), as its NVIDIA and Secure
  Boot guides say. With Secure Boot on, it first makes this machine's signing
  key and asks you for a one-time password. At the next boot a blue screen,
  MOK management, appears: choose *Enroll MOK*, *Continue*, *Yes*, type the
  password (the keyboard there is US English), and reboot. Run the script
  again: it installs the driver, waits for the module to be built, and asks
  for one more reboot. The script stops at each reboot and says so.
- **rust:** rustup with Rust 1.98.1, as CI uses.
- **qt:** the commercial Qt 6.12 kit in `~/Qt`, through
  `tools/ci/install_qt.py`. It needs this machine signed in to your Qt
  Account once: run the Qt Online Installer for Linux, sign in, and close it
  at the component list.
- **build:** QOR OS with the `linux-release` preset.

Then `tools/dev/setup-fedora.sh play` starts Prism in a window of GNOME's
session. A DualSense connects by USB, or by Bluetooth from GNOME's settings (hold PS and
Create until the light bar flashes). The kernel's `hid-playstation` driver
serves it and logind gives the signed-in person its device, so
`build/linux-release/tools/gamepads/qor-gamepads` lists it with nothing to
set up ([CONTROLLERS.md](CONTROLLERS.md)). On this laptop GNOME runs Prism on
the Intel GPU; `QOR_PLAY_GPU=discrete tools/dev/setup-fedora.sh play` runs it
on the RTX through switcheroo-control.

Booting the laptop into Fedora makes its Windows environment unavailable.
Independently, Qt CI jobs remain paused until runner isolation is accepted;
returning to Windows does not authorise restarting runners ([CI.md](CI.md)).

#### What to check there

This is the reference-laptop route. It assumes the SSD and stick described above; no current physical
setup or media action is established by these instructions. The internal drive is neither repartitioned nor erased, and
erasing the two external drives is the owner's act. Each result goes in the
[roadmap's table](ROADMAP.md#alongside-the-phases--engines) as passed, failed or
blocked, with the commit. A suite passing in WSL settles none of this.

1. **Record the configuration:** the commit, `uname -r`, `nvidia-smi`, Mesa's
   version, the display path, and `tools/dev/setup-fedora.sh check`.
2. **Prism with Home and the system applications** (`tools/dev/setup-fedora.sh
   play`, on the Intel GPU, then with `QOR_PLAY_GPU=discrete`): they open, and
   their menus, dialogs, focus, clipboard, scaling and fullscreen work.
3. **Sound:** heard through the laptop and through a headset plugged in while it
   plays.
4. **A DualSense:** by USB and by Bluetooth, listed by `qor-gamepads`, moving
   through Home, with Guide bringing Overview.
5. **Pointer capture:** a first-person view holds the mouse, Prism's way out still
   works, and losing focus or locking the screen lets go.
6. **Displays,** if another is attached: each at its own rate, and hot-plug.

The product checks this list held before 18 December (the product suites on real
hardware, QQ Studio in Prism, the first journey and Orb Run) wait with the
products; they are in this guide at the tag `parked/2026-12-18`.

## 2. Configure and build

The Ninja presets need the MSVC environment. `tools\dev\Enter-QorShell.ps1`
loads it (via `vswhere` and `vcvars64.bat`) together with Qt's `bin`, CMake and
Ninja:

```powershell
. .\tools\dev\Enter-QorShell.ps1          # dot-source once per terminal
cmake --preset ci-windows
cmake --build --preset ci-windows
ctest --preset ci-windows
```

Or in one step: `.\tools\dev\build.ps1 -Preset ci-windows [-Test] [-Target all_qmllint]`.
Use the existing QOR heavy-job lock and resource preflight. Never rebuild/relink
a running `windows-release` shell; the helper's default still names that preset,
so select `ci-windows` explicitly on the owner's workstation.

| Preset | Generator | Build type | Use |
|--------|-----------|------------|-----|
| `windows-release` | Ninja | RelWithDebInfo | Existing shell/benchmark folder; protected while its shell runs |
| `windows-debug` | Ninja | Debug | Debugging (Qt debug DLLs) |
| `windows-vs` | Visual Studio 17 2022 | multi-config | Works without a developer shell |
| `linux-release`, `linux-debug` | Ninja | | Linux |
| `ci-windows`, `ci-linux` | Ninja | RelWithDebInfo | CI settings; `ci-windows` also isolates local work from the running release shell. Both require warnings as errors and the QOR core |

Build options (`-D<option>=ON|OFF`):

| Option | Default | Effect |
|--------|---------|--------|
| `QOR_BUILD_TESTS` | ON | Tests in `tests/` |
| `QOR_BUILD_TOOLS` | ON | `qorctl`, `qor-simd` |
| `QOR_BUILD_PLATFORM` | ON | QStyle plugin, platform theme, widgets gallery |
| `QOR_BUILD_COMPOSITOR` | ON on Linux | `prism` (skipped with a warning if Qt Wayland Compositor is missing) |
| `QOR_WARNINGS_AS_ERRORS` | OFF | `/WX` or `-Werror` |
| `QOR_QT_PINNED_VERSION` | 6.12.0 | Version used by Qt auto-location |
| `QOR_BUILD_CORE` | ON where `cargo` is found | The QOR core and `tst_qorcore` ([UPSTREAM.md](UPSTREAM.md)) |
| `QOR_BUILD_SIMULATOR` | ON | The simulated services, `qor-simd`, `qor-shell` and the tests. **OFF for a device's image**: Prism then has no simulator built in, and no unlock with nothing behind it |
| `QOR_HARDENING` | ON | Exploit mitigations on every program ([QOR-0018](decisions/QOR-0018-the-security-and-quality-bar.md)). Off only to compare |
| `QOR_STORE_DEMONSTRATION` | OFF | The Store's two storefronts on a catalogue signed with a throwaway key, for development (the `linux-demonstration` and `windows-demonstration` presets; [STORE.md](STORE.md#the-demonstration-build)). **Never in a release**: every other preset sets it off, it is refused without the simulator, nothing built with it installs, and `tools/ci/check_hardening.py` fails a folder that has it |
| `QOR_SANITIZE` | empty | Sanitizers for the suites, e.g. `address,undefined` (the `linux-asan` preset). The products take it from the environment |
| `QOR_CORE_SOURCE_DIR` | empty | A local demiurge-chain checkout to build the core from instead: to change the core and QOR OS together, or to try a commit before the pin moves to it |

The pin (`QOR_CORE_COMMIT`) and the core's Cargo features
(`QOR_CORE_FEATURES`, `desktop`) are set in `core/CMakeLists.txt` and written
on every configure, so they are not options. A build folder configured at an
older pin follows a new one and says so ("the pin moved to …").

The first configure with the core clones demiurge-chain at the pin and
Corrosion v0.6.1 into the build tree, and the first build compiles the core's
Rust dependencies. Both need network access and take a few minutes; with
`desktop`, the first build of the core takes about 3–4 minutes on the
workstation. Later builds are incremental.

Outputs (Windows): executables and test binaries in `build/<preset>/`, QML
modules in `build/<preset>/qml/`, plugins in `build/<preset>/plugins/`.

### IDEs

- **Qt Creator**: open `CMakeLists.txt`, choose the *Qt 6.12.0 MSVC2022 64bit* kit. Presets are detected.
- **VS Code**: open the folder and accept the recommended extensions (Qt
  extension pack, CMake Tools, clangd). Presets, launch configurations and
  tasks are in `.vscode/`.
- **Visual Studio**: use the `windows-vs` preset, or open the folder (CMake presets are supported).

The Windows presets supply `cmakeExecutable` for IDEs:
`C:/Qt/Tools/CMake_64/bin/cmake.exe`, the existing Qt-bundled CMake (3.30.5 on
the reviewed workstation). CMake Tools can therefore resolve it when VS Code
was launched normally without the developer shell's PATH. This is an
[IDE-only preset field](https://cmake.org/cmake/help/v3.30/manual/cmake-presets.7.html#configure-preset),
not a command-line executable locator. CLI commands still require the developer
shell above or the executable's full path. A different local Qt tools location
belongs in a derived `CMakeUserPresets.json` preset; Linux presets use their
own CMake and do not inherit this Windows path.

Choose `ci-windows` for guarded workstation validation. The three build/lint
tasks now use that separate folder, protecting a running `windows-release`
shell. Automatic configure on open/edit and build before debugging are disabled
in this workspace: first check QOR workers, the shared lock and memory guard,
then explicitly configure/build. Selecting an executable or parsing presets is
not a successful compiler, product or Prism test. No machine-wide PATH,
security setting, installation or WSL resource limit is changed by this setup.

## 3. Run

```powershell
.\tools\dev\run.ps1 -Preset ci-windows -- <qor-shell options>
```

`qor-shell` options:

| Option | Description |
|--------|-------------|
| `--unlocked` | Start on the desktop instead of the lock screen |
| `--open <apps>` | Comma-separated apps to open after unlock: `files`, `music`, `notes`, `terminal`, `monitor`, `settings`. `app/page` opens a page and `app/page/section` scrolls to a section, for example `settings/sound/reactive` |
| `--play`, `--seek <seconds>` | Start the music, at a position |
| `--surface <name>` | Show `beam`, `control-center`, `overview` or `media` after start |
| `--query <text>` | Initial Beam query (with `--surface beam`) |
| `--theme light\|dark` | Force appearance (writes to the settings service) |
| `--accent <hue>` | Force accent hue in OKLCH degrees |
| `--contrast standard\|high` | Force Increase Contrast off or on |
| `--size WxH` | Window size in logical pixels (clamped to the screen) |
| `--fullscreen` | Start full screen (<kbd>F11</kbd> toggles) |
| `--services embedded\|external` | Host the simulator in-process (default) or connect to `qor-simd` |
| `--services-url <url>` | Services endpoint |
| `--scenario <file>` | Simulation scenario JSON (default: built-in `sim/scenarios/default.json`) |
| `--ephemeral` | Do not persist preferences (implied by `--screenshot` and `--benchmark`) |
| `--gpu high-performance\|low-power\|default` | GPU preference (default `high-performance`) |
| `--screenshot <file> [--delay ms]` | Save a frame (`.webp`, `.png`, `.jpg`) and exit |
| `--benchmark <seconds> [--benchmark-out file]` | Scripted animation tour, prints frame-pacing JSON, exits |
| `--script <file>` | Drive the shell with a JSON script and exit ([DEVELOPMENT.md](DEVELOPMENT.md)) |

For both `qor-shell` and `prism`, benchmark report output is part of the command's result. A failed requested-file
open, incomplete write, flush/close failure or stdout write/flush failure returns exit 1 with a generic diagnostic.
Successful reports keep their JSON schema and replace an existing report. Automation must check the native exit
status and require its own fresh, regular report file; an older file does not establish a successful run. These writes
are not an atomic replacement or a power-loss durability guarantee. `tst_framecapture` covers directory failure,
Linux virtual-full-sink file/stdout failure and complete stale-file replacement through actual subprocesses.

`--screenshot`, `--benchmark` and `--script` render audio silently (the
engine's null output; see [AUDIO.md](AUDIO.md)), see only virtual game
controllers (`QOR_GAMEPADS=virtual`; see [CONTROLLERS.md](CONTROLLERS.md)),
leave the touchpad alone (`QOR_TOUCHPAD=off`; see
[SHELL.md](design/SHELL.md#gestures)), and install from the Store into a
temporary folder (`QOR_STORE_DIR`; see [STORE.md](STORE.md)).
`QOR_STORE_URL` points the Store at another signed catalogue.
`QOR_STORE_DEMONSTRATION_URL` names the demonstration's catalogues, and is read only by a build
with `QOR_STORE_DEMONSTRATION` ([STORE.md](STORE.md#the-demonstration-build)).

Persistent preferences (appearance, accent, motion, transparency, living
wallpaper, audio and the audio-reactive interface) are stored with `QSettings`
under `QOR-MATRIX/QTOS Shell` and Notes under the `notes` category.

### Separate service process

```powershell
.\build\ci-windows\qor-simd.exe --ephemeral                 # terminal 1
.\tools\dev\run.ps1 -Preset ci-windows -- --services external --unlocked # terminal 2
.\build\ci-windows\qorctl.exe watch                         # terminal 3
```

### Prism, the Wayland compositor (Linux)

`prism` hosts the same shell as a real Wayland compositor. It runs nested
inside any Wayland or X11 session, including WSLg:

```bash
B=~/qor-build/linux-release
$B/prism/compositor/prism --unlocked --socket wayland-qor &
WAYLAND_DISPLAY=wayland-qor weston-terminal &                  # client-side decorations
WAYLAND_DISPLAY=wayland-qor QT_QPA_PLATFORM=wayland \
  $B/platform/lumen-widgets-gallery &                           # Qt app, Prism decorations
```

![Prism nested in WSLg with weston-terminal and a Qt Widgets client](images/prism-nested.webp)

| Option | Description |
|--------|-------------|
| `--unlocked` | Start on the desktop instead of the lock screen |
| `--socket <name>` | Wayland socket for clients (default: the first free `wayland-N`, printed at start) |
| `--size WxH` | Output window size |
| `--outputs N` | Drive N outputs (up to 4), side by side, each a window of `--size`. On bare metal (`QT_QPA_PLATFORM=eglfs`) every connected screen is an output instead |
| `--spread-clients` | Open each new client on the output with the fewest windows |
| `--services embedded\|external` | As for `qor-shell` |
| `--screenshot <file> [--delay ms]` | Save the output and exit (used for automated checks) |
| `--benchmark <seconds> [--benchmark-out file]` | Shell tour plus input latency; per-output JSON report, then exit ([PERFORMANCE.md](PERFORMANCE.md)) |

How clients are handled:

- **Decorations.** Clients that support `xdg-decoration` (all Qt apps) get
  Prism's title bar and controls. Clients that draw their own (Weston demos,
  GTK) get none, so nothing is drawn twice.
- **Window geometry.** A client's window geometry is aligned with the frame,
  and client-drawn shadows are clipped, never scaled.
- **Size.** If a client picks its own size (a preferred size on first map, or
  whole character cells in a terminal), the frame adopts it.
- **Window state.** Focus, maximise and minimise follow `xdg_toplevel`
  requests and states.
- **Moves.** A move started from a client's own title bar uses the same
  springs and edge snapping as Prism's.

Under WSLg, Mesa's `libEGL` warnings and "no EGL_WL_bind_wayland_display" are
expected. Clients fall back to shared-memory buffers, which is fine for
development; on device, GPU buffer sharing is part of Phase 3.

## 4. Tests and lint

On 15 November, source `5d1359e` configured/built with `ci-windows` and the
required pinned QOR core. All 22 suites selected by
`ctest --preset ci-windows -LE gpu --parallel 1` passed in 129.266 seconds;
nine GPU-labelled suites were excluded. One desktop-entry case retains its
expected Windows skip. The image-decoder errors come from the passing malformed
preview checks. Hardening passes all 33 programs and QML lint reports zero
warnings. Temporary profile/settings folders, offscreen software rendering,
the core's null audio output and virtual controllers isolate this selection.
Rust's pinned `proc-macro-error2` 2.0.1 future-compatibility warning remains:
the successful build is not warning-free. All 550 core resource samples stay
at or above 3,422 MiB against the unchanged 3,072-MiB floor. The original Windows
coordinator holds its real lock throughout, with 30 resident-worker admission
samples and continuous monitoring. Full GPU/product, native Linux OS and
isolated-CI acceptance remain separate. Current receipts:
`build/development-2026-11-15/session-08/`; the preceding 13 November run remains
in `build/development-2026-11-13/session-01/`.

```powershell
ctest --preset ci-windows                           # all suites in this build
ctest --preset ci-windows -LE gpu                    # excludes GPU-dependent suites
cmake --build --preset ci-windows --target all_qmllint
python tools\tokens\generate_tokens.py --check
python tools\ci\check_headers.py
.\.venv\Scripts\pre-commit run --all-files
```

The repository's `.qmllint.ini` sets `MaxWarnings=0`, so a native `all_qmllint` command fails on warnings as well as errors.
It changes no diagnostic category or severity. A failing lint command is separate from passing
runtime tests; the existing warning backlog must be resolved before the zero-warning requirement passes.

QQ's Qt Spatial Audio lint diagnosis and its metadata workaround
(`cmake/QorSpatialAudioMetadata.cmake`, 4 to 15 November), and the Q Pi kernel
WAIT_BO backport review (`image/pi/kernel-wait-bo/`, 16 November), are set aside
with QQ and Q Pi by [QOR-0030](decisions/QOR-0030-bare-metal-first.md). Their
text is in this guide at the tag `parked/2026-12-18`.

The selected collector check also runs in the existing Windows kit without showing a window or using a graphics
card. Use `ci-windows`, leaving a running `windows-release` shell alone:

```powershell
cmake --build --preset ci-windows --target tst_framecapture --parallel 1
ctest --preset ci-windows --test-dir build/ci-windows -T Test -R "^tst_framecapture$" --no-tests=error --parallel 1 --verbose --output-on-failure --timeout 120
```

The explicit folder is needed for this recorded CTest dashboard invocation; the first preset-only dashboard command
selected the source folder and exited 8 with no tests. Its failed record is retained. The corrected test-only run
passes nine cases/seven functions with zero failures/skips; source hashes, compiler commands and the fresh program
are verified. Directory failure and complete report replacement run on Windows; the two `/dev/full` cases are
Linux-only and do not count as Windows passes or skips. This synthetic hidden software check, plus a 21-program
header hardening audit, proves neither hardware timing nor a full Windows or OS build.

## 5. Install and deploy

```powershell
cmake --install build\ci-windows --prefix dist\qor-os
```

The install step runs Qt's deployment script (`qt_generate_deploy_qml_app_script`,
which calls `windeployqt` on Windows) to produce a self-contained folder with
the required Qt libraries, plugins and QML modules. The result runs on a
machine without Qt installed (verified with an empty `PATH`).

Because the QOR OS QML modules are static and embedded in the executable,
`qor-shell` sets `QT_QML_IMPORT_SCANNER_EXTRA_ROOT_PATHS` to `kit/`, `apps/`
and `services/` so the deployment scan finds their imports (for example
`QtCore` and `QtGraphs`). Add new module directories there.

## 6. The products (QQ, ARQADE, QOR Media)

QQ, ARQADE and QOR Media are set aside by
[QOR-0030](decisions/QOR-0030-bare-metal-first.md) until QOR OS boots and runs on
bare metal. Their CMake projects and `build.ps1` scripts, `tools/dev/products.ps1`,
`products-tests.ps1` and `products-report.py`, and the instructions for them, are
kept whole at the tag `parked/2026-12-18`. Each comes back as an application on
the booting operating system by a record of its own, which restores its paths
from the tag with its build, CI, tests and documents (QOR-0030, decision 7).

Prism's own side of hosting them stays: `tst_producthost` and `prism_products`
test it with stand-ins (`prism-test-arqade`, `prism-test-media`,
`prism-test-qq-studio`, `prism-test-qq-player`), driven by
`tools/dev/prism-products.py`, and need no product's code.

### On Linux

`tools/dev/products.sh`, `products-display.qml`, `secret-service.py` and
`first-journey.py`, which built and tested the products on Linux on a hidden
display, are set aside with them; their instructions are in this guide at the
tag `parked/2026-12-18`. Two facts from that work still apply to the operating
system:

- **WSL's GPU:** on 28 October three runs that drew on the GPU under WSL,
  through Mesa's Direct3D 12 driver, hung the Windows PC
  ([CI.md](CI.md#the-carried-products)). The products' runs were then fenced from
  `/dev/dxg`. Treat a GPU run under WSL as able to freeze the PC.
- **Software rendering:** a pass in software (llvmpipe) says nothing of a real
  GPU, sound or controller ([CI.md](CI.md#what-linux-runs)).

## 7. Troubleshooting

| Symptom | Fix |
|---------|-----|
| `Cannot open include file: 'rep_…_replica.h'` | Reconfigure; generated headers live in the build tree (`services/`, `tools/qorctl/`) |
| Configure can't find Qt | Set `QOR_QT_DIR` to the kit (`C:\Qt\6.12.0\msvc2022_64`) or pass `-DCMAKE_PREFIX_PATH=…` |
| `cl` not found with Ninja presets | Dot-source `tools\dev\Enter-QorShell.ps1`, or use the `windows-vs` preset |
| No console output from `qor-shell` | It is a GUI-subsystem app. Set `QT_FORCE_STDERR_LOGGING=1` and redirect stderr. Use `QT_LOGGING_RULES="qor.*=true"` for QOR OS categories |
| Test output missing in `ctest` | Tests set `QT_FORCE_STDERR_LOGGING=1`; run the binary with `-o -,txt` to see QtTest output directly |
| Low frame rate on a laptop | Check the log line `GPU: …`. Use `--gpu high-performance`, or force an adapter with `QT_D3D_ADAPTER_INDEX` (`QSG_INFO=1` lists adapters) |
| Shader or graphics issues | `QSG_INFO=1` prints the RHI backend and adapter; `QSG_RHI_BACKEND=vulkan\|opengl\|d3d12` switches backends |
| Services did not initialise in time | Another QOR OS instance holds the bus's socket (`$XDG_RUNTIME_DIR/qor-services` on Linux, `local:qor-services` elsewhere). The host falls back to a PID-suffixed endpoint; pass `--services-url` to `qorctl` |
| `QOR core: No QOR core at …` or Corrosion cannot find `cargo` | Install Rust from rustup (1.91+), open a new terminal, and reconfigure; or turn the core off with `-DQOR_BUILD_CORE=OFF` |
| The core's configure cannot fetch demiurge-chain | It needs network access to GitHub once per build tree; or point `QOR_CORE_SOURCE_DIR` at a local checkout |

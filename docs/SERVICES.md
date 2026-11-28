# System services

The [PC Alpha evidence matrix](../site/os/content/en/alpha/compatibility.md) separates the versioned Prism consumer, trusted Launcher publisher, server welcome and observed delivery. An unavailable service leaves the local Standard session usable.

QOR OS system services are defined as **Qt Remote Objects contracts** in
[`services/interfaces/`](../services/interfaces/). The shell, apps,
`qorctl` and tests use *replicas* of these contracts. Simulated *sources*
live in [`sim/`](../sim/). The device `qor-*d` daemons named below are planned
implementations of the same contracts; they are not built services in this tree.
The full device layer remains blocked on real services and authentication
([image/README.md](../image/README.md#intended-full-device-image)).

Property modes used in the contracts:

| Mode | Source | Replica |
|------|--------|---------|
| `READWRITE` | getter + setter | getter + setter (writes are sent to the source) |
| `SOURCEONLYSETTER` | getter + setter | read-only |

## Contracts

### `Network` — `network.rep` (device: qor-netd over NetworkManagerQt)

| Member | Type | Mode / kind | Meaning |
|--------|------|-------------|---------|
| `wifiEnabled` | bool | READWRITE | Wi-Fi radio on |
| `online` | bool | source-only | Connected with a route |
| `activeSsid` | QString | source-only | Current network, empty if none |
| `signalBars` | int | source-only | 0 to 3 |
| `accessPoints` | QVariantList | source-only | `[{ssid, bars, secure}]` |
| `connecting` | bool | source-only | Association in progress |
| `connectTo(ssid)` | slot | | Join a network |
| `disconnectNetwork()` | slot | | Leave the current network |
| `connectionFailed(ssid, reason)` | signal | | Join failed |

### `Bluetooth` — `bluetooth.rep` (device: qor-btd over BluezQt)

| Member | Type | Mode / kind | Meaning |
|--------|------|-------------|---------|
| `enabled` | bool | READWRITE | Adapter powered |
| `devices` | QVariantList | source-only | `[{name, kind, connected, battery}]`. `kind`: headphones, keyboard, mouse or speaker. `battery` is -1 if unknown |
| `toggleDevice(name)` | slot | | Connect or disconnect a paired device |

### `Power` — `power.rep` (device: qor-powerd over UPower and logind)

| Member | Type | Mode / kind | Meaning |
|--------|------|-------------|---------|
| `batteryLevel` | int | source-only | 0 to 100 |
| `charging` | bool | source-only | |
| `onBattery` | bool | source-only | |
| `minutesRemaining` | int | source-only | To empty, or to full while charging; -1 if unknown |
| `profile` | QString | READWRITE | `power-saver`, `balanced` or `performance` |
| `suspend()` | slot | | |
| `batteryLow(level)` | signal | | At 20% and 10% |

### `Audio` — `audio.rep` (device: qor-audiod over PipeWire)

In simulation this is backed by the QOR OS audio engine and the machine's real
outputs; see [AUDIO.md](AUDIO.md).

| Member | Type | Mode / kind | Meaning |
|--------|------|-------------|---------|
| `volume` | double | READWRITE | 0.0 to 1.0, perceptual (cubic taper) |
| `muted` | bool | READWRITE | |
| `outputDevice` | QString | source-only | Name of the output in use |
| `outputDevices` | QStringList | source-only | |
| `outputAvailable` | bool | source-only | False when audio is rendered silently (no device, or the null output) |
| `equalizer` | QVariantList | source-only | Five gains in dB (−12..12) at 60 Hz, 250 Hz, 1 kHz, 4 kHz, 12 kHz |
| `equalizerPreset` | QString | source-only | Preset name, or "Custom" |
| `equalizerPresets` | QStringList | source-only | Flat, Bass Boost, Warm, Vocal, Bright, Loudness, Late Night |
| `systemSounds` | bool | READWRITE | Interface sounds |
| `systemVolume` | double | READWRITE | 0.0 to 1.0, relative to `volume` |
| `active` | bool | source-only | Something audible is playing |
| `selectOutput(device)` | slot | | By name |
| `setEqualizerBand(band, gainDb)` | slot | | Half-decibel steps |
| `applyEqualizerPreset(name)` | slot | | |
| `analysis(bands, level, reactive, beat, beatStrength)` | signal | | ~60 Hz while active: 48 bands 30 Hz–16 kHz (0..1), loudness, energy in the reactive range, beat counter, beat strength |

### `Display` — `display.rep` (owned by Prism, persisted by settingsd)

| Member | Type | Mode | Meaning |
|--------|------|------|---------|
| `brightness` | double | READWRITE | 0.0 to 1.0 |
| `nightLight` | bool | READWRITE | |
| `nightLightTemperature` | int | READWRITE | Kelvin |

### `Media` — `media.rep` (device: aggregated MPRIS sessions)

| Member | Type | Mode / kind | Meaning |
|--------|------|-------------|---------|
| `available` | bool | source-only | A session exists |
| `title`, `artist`, `album`, `player` | QString | source-only | |
| `artworkHue` | double | source-only | OKLCH hue used for generated artwork |
| `playing` | bool | READWRITE | |
| `shuffle` | bool | READWRITE | Play in a shuffled order: every track once per pass, starting from the current one |
| `repeat` | int | READWRITE | 0: stop after the last track (ready at the first), 1: repeat the queue (default), 2: repeat the track |
| `buffering` | bool | source-only | A file is still loading at the play position |
| `position`, `duration` | double | source-only | Seconds; `duration` is 0 until a file's length is known |
| `queue` | QVariantList | source-only | `[{title, artist, album, duration, hue, kind, path, session}]`: `kind` is `session` (generated live from `session: {style, mode, bpm, root, seed}`) or `file` (`path`) |
| `queueIndex` | int | source-only | |
| `togglePlayback()`, `next()`, `previous()`, `seek(s)`, `playIndex(i)` | slots | | `previous()` restarts the track if more than 3 s in |

### `Notifications` — `notifications.rep` (device: qor-notifyd, also serves `org.freedesktop.Notifications`)

| Member | Type | Mode / kind | Meaning |
|--------|------|-------------|---------|
| `doNotDisturb` | bool | READWRITE | Focus: banners are suppressed, history is kept |
| `unreadCount` | int | source-only | |
| `notify(appId, title, body, icon)` | slot | | `icon` is a Lumen icon name |
| `dismiss(id)`, `markAllRead()` | slots | | |
| `posted(id, appId, title, body, icon)` | signal | | |
| `dismissed(id)` | signal | | |

### `Settings` — `settings.rep` (device: qor-settingsd)

| Member | Type | Mode | Meaning |
|--------|------|------|---------|
| `darkMode` | bool | READWRITE | Appearance |
| `accentHue` | double | READWRITE | OKLCH degrees |
| `reduceMotion`, `reduceTransparency`, `increaseContrast`, `livingWallpaper` | bool | READWRITE | |
| `audioReactive` | bool | READWRITE | The interface moves with what is playing (default on) |
| `reactiveIntensity` | double | READWRITE | 0.0 to 1.0 (default 0.6) |
| `reactiveLowHz`, `reactiveHighHz` | double | READWRITE | The frequencies it reacts to (default 40–160 Hz) |
| `controllerInterface` | bool | READWRITE | A game controller drives the interface now (not remembered; see [CONTROLLERS.md](CONTROLLERS.md)) |
| `controllerAutoSwitch` | bool | READWRITE | Switch when a controller connects, without asking |
| `controllerCursorSpeed` | double | READWRITE | 0.0 to 1.0 |
| `controllerVibration`, `controllerLightbar` | bool | READWRITE | Feedback; PlayStation light bars in the accent colour |
| `creatorFeatures` | bool | READWRITE | The Creator Store, off by default. A preference: what protects is the Store's engine, which is handed it ([STORE.md](STORE.md)) |
| `userName`, `hostName` | QString | source-only | |

### `SimControl` — `simcontrol.rep` (simulation only)

| Member | Kind | Meaning |
|--------|------|---------|
| `scenario` | property | Loaded scenario name |
| `setBattery(level, charging)` | slot | |
| `setSignal(bars)` | slot | |
| `postNotification(appId, title, body)` | slot | |
| `replayScenario()` | slot | Re-schedule the scenario's notifications |

## Optional QOR ID and Social state in Prism

`Services.social` is a read-only version 1 view in `QOR.Services`. It starts
with `sessionState == "unavailable"`, `ready == false` and `messageRevision == 0`.
It is independent of the system services startup check. Prism has no live
publisher or Social app entry.

The intended publisher is the trusted Launcher host. Its lifecycle owner must
supply a current validation observation, withdraw it on expiry and retire the
old binding on a profile switch. Only completed local sign-out supplies
`signed_out`. The host keeps credentials and the Social socket. It must deliver
ordered callbacks on the receiver's thread, with the original owner and
connection tickets captured before asynchronous work begins.

| Host observation | Prism view |
| --- | --- |
| Current owner reports `active` | Session active. A new socket attempt starts with Social unavailable. |
| Core `Events::welcome` for that attempt | Social ready. `Events::status(Connected)` alone cannot enable it. |
| Core `Events::event` reports `message.created` after welcome | Increment the current connection's message revision. The host discards the event payload. |
| Socket disconnects or a new attempt begins | Clear ready and message revision. The independent QOR ID observation survives. |
| Owner switches, signs out, loses validation or disconnects | Clear Social state and retire the old callbacks. Unknown status and unsupported versions report `unavailable`. |

The native receiver accepts no identifiers, bodies or credentials. Outgoing
requests and chat rendering remain pending. The pinned Core's synchronous C
bridge has no subscription to the running Launcher's lifecycle or its Rust
`Events` callbacks. Connecting them requires an approved owner-bound host
interface. The general services bus does not authenticate that owner.
See the [receiver](../services/qml/socialsession.h), [Core pin](../core/CMakeLists.txt)
and [Launcher validation note](QOR-ID-LAUNCHER-VALIDATION-2026-11-26.md).

### Owner-bound publisher for upstream review

Launcher host reference `15d4766`, Core pin `6a4822d`. The proposed publisher
belongs to `tools/qor-launcher/src-tauri/src/lib.rs::AppState`, beside the
identity lifecycle and the existing `social_connect` and `SocialEvents` adapter.
The private candidate's `AppState::qor_id_status_v1` reads an in-process
validation observation. The pinned `core/src/bridge.rs` exports version, call
and free. Its `core/src/commands.rs::call` dispatches four synchronous queries
and has no handle to that running owner. Loading another copy of Core in Prism
would create no such handle.

Proposed upstream contract and acceptance, before wiring an app entry:

1. Register one versioned, read-only observer with the authenticated Launcher
   host. Atomically subscribe and deliver the initial status for the current
   owner, then serialize updates on that subscription. Give the host a way to
   cancel the subscription and drain or invalidate queued deliveries. Start
   unavailable on attachment or reattachment. An initial ready snapshot requires
   an accepted welcome recorded for that same current owner and socket. On
   close, reset the receiver even if the last message said active. Host and connection tickets are local
   callback bookkeeping. No subject, handle, endpoint, token, reason string
   or message body crosses to Prism.
2. Publish from the lifecycle that establishes or retires validation. Capture
   the owner before restore/refresh work, recheck it at completion and withdraw
   active at expiry even while the socket is idle. Retire it before switching
   profiles or starting sign-out cleanup. Publish signed out only after the
   explicit local decision completes. A socket's `Status::SignedOut` alone
   cannot make that decision.
3. Extend `tools/qor-launcher/core/src/social.rs::Social::run` at each call to
   `session` with a per-attempt observer or equivalent start/end scope. Today
   the loop reuses one `Events` object, and token-expired retries may start
   without a fresh `Connecting` status. Retire the attempt on every end path.
   Adapt the existing `Events::{status,welcome,event}` in Launcher. Only
   `converse` receiving the current server welcome opens delivery. Project
   the allowlisted `message.created` as a content-free change signal. Other
   events and late callbacks have no effect. The host retains all socket and
   credential operations.
4. Add upstream synthetic cases in the host's `src-tauri/src/lib.rs` test
   module and `tools/qor-launcher/core/src/social/tests.rs`. Queue A's welcome and message, switch to B, complete A's work, then
   run B through connected-without-welcome, welcome and one message. Expect
   readiness only at B's welcome and one revision. Exercise silent expiry,
   token-expired retry, sign-out, subscriber disappearance and reconnect during
   the initial snapshot. Old events must never reopen delivery. Inspect every
   exported field. Keep the cross-platform receiver test
   [tst_socialsession](../tests/services/tst_socialsession.cpp) separate from
   a future two-process test of the actual publisher, ordered delivery and
   owner loss.

The authenticated host-to-Prism subscription and its disconnect notification
still require an upstream transport decision. The current Qt services bus and
Tauri UI event broadcasts do not establish this boundary. Review the host
adapter and compatible Core change upstream before considering a pin update.

Receiver commit `a721b4e` has four synthetic Windows Qt cases. Neither the current Linux host subscription nor a two-process Linux test has run. The [web preview](../site/os/README.md) uses the same service method names in its synthetic conversation checks. The Launcher’s separate frozen Windows dependency graphs resolved to 355 and 863 packages. Execution remains at **0 of 8** fixtures pending an approved disposable guest and offline transfer.

## Using services from QML

```qml
import QOR.Services

Switch {
    checked: Services.network.wifiEnabled
    onToggled: Services.network.wifiEnabled = checked    // READWRITE: sent to the source
}
Text { text: Services.power.batteryLevel + "%" }
Button { onClicked: Services.media.togglePlayback() }    // remote slot
Connections {
    target: Services.notifications
    function onPosted(id: int, appId: string, title: string, body: string, icon: string) { … }
}
// Ask the system (the shell) to do something:
Button { onClicked: Intents.openApp("settings", { page: "display" }) }
```

`Intents` actions: `app.open {id, page?, folder?, select?}`, `session.lock`,
`shell.overview`, `shell.beam`, `shell.space {index}`.

## Endpoints

| Platform | Default URL |
|----------|-------------|
| Windows, macOS | `local:qor-services` |
| Linux | `local:$XDG_RUNTIME_DIR/qor-services` |

On Linux it is a socket in a folder only the person can enter, never an abstract
socket, which takes no permissions: Qt Remote Objects has no authentication, and
its decoder trusts what it is sent, so whoever reaches the socket can do what the
shell can, and crash whatever hosts it. Nothing sandboxed is ever given it. The
socket, and the named pipe that stands for it on Windows, admit only the person's
own account (`QLocalServer::UserAccessOption`).

On 5 November 2026 the full native Windows service suite passes 17 Qt cases/all 15 functions, zero failures/skips,
in 4.77 seconds with the existing commercial Qt 6.12 kit. Its Windows test reads the actual private pipe's access-control
list and requires every allowance to match this test process's user identifier, held in memory and never printed.
The simulator is nonpersistent, with synthetic network/media/settings, null audio and virtual controllers; no ambient
music-directory opt-in is present. Fresh records, 53 source hashes, actual compiler commands and the rebuilt executable
are verified; hardening reads 21 existing program headers with none falling short. This validates the private pipe's
Windows permissions and the service round trips, not an attack by another account, runner isolation or hardware.

The embedded host (`qor-shell`) and `qor-simd` fall back to
`…-<pid>` if the default is taken. Override with `--services-url` /
`--url`.

## Scenarios

The simulator loads [`sim/scenarios/default.json`](../sim/scenarios/default.json)
(embedded in the binary) or a file passed with `--scenario`. Keys:

| Key | Content |
|-----|---------|
| `name`, `description` | Metadata |
| `user` | `{name, host}` → Settings `userName`, `hostName` |
| `network` | `{ssid, accessPoints: [{ssid, bars, secure}]}` |
| `bluetooth` | `{devices: [{name, kind, connected, battery}]}` |
| `power` | `{batteryLevel, charging, secondsPerPercent}` |
| `audio` | `{volume, devices: [..], output}` |
| `media` | `{player, playing, index, position, queue: [{title, artist, album, duration, hue, kind, session \| path}]}` |
| `notifications` | `[{atMs, app, title, body, icon}]`, posted relative to start |

## qorctl

```text
qorctl [--url <url>] <command> [args]

status                         Print system state
theme light|dark               Set the appearance
accent <hue>                   Set the accent hue (0-360)
motion on|off                  Reduce motion
transparency on|off            Reduce transparency
contrast on|off                Increase contrast
wifi on|off                    Toggle Wi-Fi
connect <ssid>                 Join a Wi-Fi network
volume <0-100>                 Set output volume
media play|pause|next|prev     Control the media session
media seek <seconds>           Seek in the current track
media shuffle on|off           Shuffle the queue
media repeat off|all|one       Repeat the queue or the track
eq <preset>                    Equaliser preset (Flat, "Bass Boost", ...)
sounds on|off                  Interface sounds
reactive on|off                Audio-reactive interface
reactive intensity <0-100>     How strongly it reacts
reactive range <low> <high>    The frequencies it reacts to, in Hz
spectrum [seconds]             Live spectrum, level and beats of what plays
dnd on|off                     Do Not Disturb
notify <title> [body] [--app id]   Post a notification
watch                          Stream notifications, appearance and media changes
battery <0-100> [charging]     (simulation) Set the battery level
scenario replay                (simulation) Replay scenario notifications
```

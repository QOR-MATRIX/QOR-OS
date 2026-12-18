# Qt in QOR OS: module and tool map

Qt supplies QOR OS's interface and application framework; the QOR core and Linux
substrate have their own implementations. This map records Qt dependencies and
planned roles in QOR OS. The products (QQ, ARQADE, QOR Media) are set aside at the
tag `parked/2026-12-18` ([QOR-0030](decisions/QOR-0030-bare-metal-first.md)); modules
only they used are marked **Set aside** and return with them. It is not an
inventory of an installed Enterprise kit or proof of its entitlement. Status:

- **In use**: referenced by current source/build integration. Platform-specific
  execution evidence remains in [ROADMAP.md](ROADMAP.md) and [BUILDING.md](BUILDING.md).
- **Phase N**: scheduled for that roadmap phase ([ROADMAP.md](ROADMAP.md)).
- **Evaluate**: needs a QOR decision before adoption.
- **Set aside**: used only by a set-aside product; not referenced by the working tree.
- **Not used**: superseded or out of scope (with the reason).

Q Pi, whose acceptance needed an entitled commercial Qt 6.12 Linux ARM64 kit and a
complete 16-KiB-compatible dependency closure, is set aside with its kit acceptance
procedure (QOR-0030). No complete target kit, dependency closure or bootable Pi
image was accepted. See [OWNER.md](../OWNER.md) and [ROADMAP.md](ROADMAP.md) for
current evidence and remaining work.

## Essentials

| Module | Role in QOR OS | Status |
|--------|--------------|--------|
| Qt Core | Event loop, objects, properties, `QSettings`, JSON, logging categories | **In use** |
| Qt Gui | `QColor` (OKLCH math), fonts, QRhi graphics abstraction, platform plugins | **In use** |
| Qt private headers (`GuiPrivate`, `QmlPrivate`) | Root shell, platform, Store and test integration; match the selected Qt build and target ABI | **In use** |
| Qt Qml | QML engine, `QML_ELEMENT`/`QML_SINGLETON`/`QML_FOREIGN` registration | **In use** |
| Qt Qml Core (`QtCore` QML) | `Settings` for Notes persistence | **In use** |
| Qt Quick | The entire shell and apps; scene graph; `ShaderEffect`, `FrameAnimation`, pointer handlers | **In use** |
| Qt Quick Controls + Templates | The **Lumen** style (24 controls on `QtQuick.Templates`) | **In use** |
| Qt Quick Effects | `MultiEffect` blur for the shared `Backdrop` | **In use** |
| Qt Quick Shapes | The equaliser's response curve in Settings; will host vector icons from Qt VectorImage | **In use** |
| Qt Quick Layouts | Linked; available for app layouts | **In use** (available) |
| Qt Widgets | Lumen `QStyle` and the widgets gallery | **In use** |
| Qt Test / Qt Quick Test | C++ and QML test suites | **In use** |
| Qt Network | Underlies Qt Remote Objects local sockets; Prism's product-host channel, the simulator and the Store's engine; online accounts later | **In use** |
| Qt Concurrent | Scanning the music library in the background; the indexer (`qor-indexd`) later | **In use** |
| Qt Sql | SQLite FTS5 index for Beam file search | Phase 3 |
| Qt Svg | Rasterises Lucide icons for GPU tinting | **In use** |
| Qt OpenGL / OpenGL Widgets | Only through QRhi's OpenGL backend; no direct use | Not used directly |
| Qt Print Support | Printing via portals and CUPS | Phase 3 |
| Qt DBus | Notifications, MPRIS and portal services; QQ's Linux provider-key backend linked it | Phase 3; **Set aside** (QQ) |
| Qt Xml | Only through other modules (repc output, SVG) | Not used directly |

## Add-ons

| Module | Role in QOR OS | Status |
|--------|--------------|--------|
| **Qt Shader Tools** | `qt_add_shaders`: Lumen SDF, glass, icon, mask and Aurora shaders → SPIR-V, GLSL, HLSL, MSL | **In use** |
| **Qt Remote Objects** | IPC for every system service; `repc` codegen; replicas typed for QML | **In use** |
| **Qt Graphs** | Monitor app charts (`GraphsView`, `AreaSeries`, `SplineSeries`) | **In use** |
| **Qt Image Formats** | WebP screenshots and documentation images | **In use** |
| **Qt Wayland Compositor** | `prism`: Wayland compositor hosting the shell (Linux) | **In use** (experimental) |
| Qt Wayland (client) | Qt clients inside Prism: Prism's stand-in products and test clients, and real Qt apps | **In use** (Linux) |
| **Qt Multimedia** | The [audio engine](AUDIO.md): real-time output (`QAudioSink` callback interface), music decoding (`QAudioDecoder`, FFmpeg), device tracking (`QMediaDevices`), interface sounds (`SoundEffect`); QOR Media's player and QQ's music and sound, set aside. Later: Camera, screen recording in Prism, video Quick Look | **In use** |
| **Qt Quick 3D** (with Asset Utils, Helpers, Particles) | QQ's worlds, glTF models and particles; ARQADE's home and games in 3D. Later: Spatial Overview, 3D Quick Look, Settings hero | **Set aside** (QQ, ARQADE); later for the shell |
| Qt Quick 3D Xr | Spatial mode on OpenXR headsets | Phase 4 |
| **Qt Quick 3D Physics** | QQ's `Scene.qml` imports the runtime physics module for bodies, collisions and the 3D player; check the selected commercial kit's module entitlement | **Set aside** (QQ) |
| **Qt Spatial Audio** | QQ's sounds placed in a world; positional UI sound design later (VISION §5) | **Set aside** (QQ); later for the shell |
| Qt Lottie | Expressive animated symbols | Phase 4 |
| Qt Quick Timeline | Choreographed sequences: onboarding, setup assistant | Phase 4 |
| Qt Quick VectorImage (`svgtoqml`) | Icons compiled to native Qt Quick Shapes instead of rasterised SVG | Phase 4 |
| Qt Canvas Painter (new in 6.12) | GPU 2D painting for a sketch app and custom charts | Evaluate |
| Qt Labs StyleKit (new in 6.12) | Declarative styling engine; possible future home of the Lumen style ([QTOS-0007](decisions/qtos/QTOS-0007-lumen-style-on-quick-templates.md)) | Evaluate |
| Qt Quick Effect Maker | Authoring new Lumen effects visually | Phase 4 |
| Qt Quick Particles | Restrained celebratory moments (setup complete) | Evaluate |
| Qt Virtual Keyboard | Tablet mode, touch lock screen, and IME on touch devices | Phase 4 |
| Qt TextToSpeech | Qt-native screen reader (VISION §11) | Phase 4 |
| Qt WebEngine | Browser app, web content in apps; not a dependency of the current application targets | Phase 3 |
| Qt WebView / WebChannel / WebSockets | Lightweight web views; JS↔QML bridges; companion device channels | Phase 3–4 |
| **Qt PDF** | QOR Media's reader (with PDFium for changing a PDF); PDF Quick Look later | **Set aside** (QOR Media) |
| Qt Positioning / Qt Location | `qor-locationd`; Maps app (MapLibre plugin) | Phase 3–4 |
| Qt Sensors | Auto-rotate, ambient light → auto-brightness, lid angle | Phase 3 |
| Qt Bluetooth / Connectivity / NFC | App-level BLE and NFC (system Bluetooth uses BluezQt in `qor-btd`) | Phase 3 |
| Qt Network Authorization | OAuth2 for online accounts (`qor-accountsd`) | Phase 3 |
| Qt gRPC / Qt Protobuf | `qor-assistd` API; companion devices | Phase 4 |
| Qt HTTP Server | Local automation endpoint for Flows and developer tooling | Phase 4 |
| Qt MCP | Candidate for exposing QOR OS intents to AI assistants; QQ, set aside, has its own `qqmcp` implementation on Qt Core/Network | Evaluate |
| Qt OpenAPI | Generated clients for cloud services in apps | Evaluate |
| Qt MQTT / CoAP / OPC UA / Serial Bus / Serial Port | Smart-home and IoT triggers for Flows | Phase 4 |
| Qt SCXML / State Machine | Session lifecycle (boot, greeter, lock, sleep) in `qor-sessiond` | Phase 3 |
| Qt Task Tree | Structured async pipelines for updates and indexing | Evaluate |
| Qt Help | In-OS documentation and tips | Phase 4 |
| Qt VNC Server | Remote assistance on devices | Phase 4 |
| Qt 3D, Qt Data Visualization, Qt Charts | Superseded by Qt Quick 3D and Qt Graphs | Not used |
| Qt 5 Compatibility | No Qt 5 code | Not used |
| Active Qt | Windows COM integration, not relevant to the OS | Not used |

## Device and enterprise components

| Component | Role in QOR OS | Status |
|-----------|--------------|--------|
| Qt for Device Creation / Boot2Qt (`meta-boot2qt`) | QTOS's retired Yocto option; Fedora remains the full-device base, with the scoped Trixie Q Pi exception ([QOR-0004](decisions/QOR-0004-the-base-image-is-fedora-atomic.md), [QOR-0025](decisions/QOR-0025-q-pi-development-edition.md)) | Not used |
| Qt for WebAssembly (multithreaded kit) | QQ's Emscripten configuration selects Player-only builds; browser execution/kit qualification is separate | **Set aside** (QQ) |
| Qt Application Manager | App lifecycle, packages, intents, quick-launch on device | Phase 3 |
| Qt Interface Framework (QFace + `ifcodegen`) | Generate service frontends, QtRO backends and simulation backends from one IDL | Evaluate (Phase 1) |
| Qt for MCUs | Companion hardware (remote, wearable) speaking QOR OS services | Phase 4 |
| Qt Safe Renderer | Not applicable to a desktop OS | Not used |

## Tools

| Tool | Role in QOR OS | Status |
|------|--------------|--------|
| CMake integration (`qt_add_qml_module`, `qt_add_shaders`, `qt_add_repc_*`, `qt_generate_deploy_qml_app_script`) | The entire build | **In use** |
| `qmlsc` (Qt Quick Compiler extensions) | QML compilation selected by the observed Windows commercial kit; verify the actual toolchain on each target kit | **In use** (observed Windows build) |
| `qmllint` | Zero-warning gate (`all_qmllint`) | **In use** |
| `qmlls` | Editor intelligence (`QT_QML_GENERATE_QMLLS_INI`) | **In use** |
| `qmlformat` | Formatting config in `.qmlformat.ini` (advisory) | **In use** (advisory) |
| `repc` | Service contract code generation | **In use** |
| `qsb` | Shader baking (through `qt_add_shaders`) | **In use** |
| `windeployqt` | Deployment through `cmake --install` | **In use** |
| `balsam` / `balsamui` | Importing 3D assets for QQ, Quick Look and Spatial | Phase 4 |
| `lottietoqml`, `svgtoqml` | Converting motion and vector assets to native QML | Phase 4 |
| Qt Linguist (`lupdate`, `lrelease`) | Translation extraction and compiled catalogues; translation completeness needs separate validation | Phase 3 |
| Qt Creator | Supported IDE workflow, QML profiler and debugger ([BUILDING.md](BUILDING.md)); installation/add-on entitlement is separate | Documented workflow |
| Qt Design Studio | Designer workflow against Lumen tokens; Figma bridge | Phase 1 |
| Qt Installer Framework | Developer SDK installer | Phase 4 |
| Squish, Coco, Axivion (Qt Group quality tools) | GUI automation, coverage, architecture analysis, if licensed | Evaluate |
| Qt VS Code extensions | Recommended in `.vscode/extensions.json`; IDE configure/build is explicit on the owner's machine | Recommended |

## Third-party Qt-based software

Planned adoptions from the wider Qt ecosystem (VISION §9). These are
licensing-reviewed before inclusion:

| Software | Role |
|----------|------|
| KDE Frameworks (NetworkManagerQt, BluezQt, ModemManagerQt, KFileMetaData, KIO, Kirigami) | Device-side service backends and file metadata |
| Calamares | Inactive native Qt installer-framework candidate; its disk/deployment backend is not integrated ([QOR-0023](decisions/QOR-0023-installation-uses-proven-backends.md)) |
| KDE Connect | Phone continuity |
| libQuotient | Matrix messaging |
| LibreOffice (Qt 6 VCL), Kate, Okular, Krita, Kdenlive, OBS Studio, MuseScore, FreeCAD, KeePassXC, VLC | Curated third-party apps, themed by the `qor` platform theme and Lumen QStyle |

Start with **Hello Lumen**, the original app in `sdk/templates/qor-app`. Its button opens Settings through an intent. The template includes a CMake target, editable QML and an application manifest. The current API is a preview for in-tree development.

## Build and run
Use a reviewed QOR OS checkout, the matching commercial Qt 6.12 kit and the repository developer shell. In a separate build directory on Windows:

```powershell
cmake --preset windows-release -B build/hello -DQOR_BUILD_CORE=OFF -DQOR_BUILD_SDK_EXAMPLE=ON
cmake --build build/hello --target hello-lumen --parallel 1
```

The Windows Ninja build puts `hello-lumen.exe` in the configured runtime output directory. Run the executable with `--smoke` to require a loaded window and a queued frame. To debug, launch it in the same Qt developer shell with a breakpoint in `main.cpp`.

## Change the app
Edit `Main.qml` to change the title or the Settings page requested by its button. Rebuild the same target. The in-tree build links the static Kit, Lumen and Services plugins. The app receives no account credentials.

## Package and migrate
Keep the application ID and entry point in `info.yaml` together when moving the sample. System registration and Store submission are separate reviews. The standalone SDK archive, externally supported OS version range and published package-signing flow remain pending. There is no SDK download for this revision.

## Source reference
In the private repository, `sdk/README.md` covers templates, API discovery and migration boundaries. `docs/DEVELOPMENT.md` covers app registration and debugging. `CONTRIBUTING.md` explains ownership, local checks and the evidence to include with a change. [Search the guides](/docs).

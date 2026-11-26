# QOR OS — top-level build
#
# Builds the Lumen kit, the simulated system services, the Prism shell, the
# first-party apps, the developer tools and the link to the QOR core. The
# products from demiurge-chain (products/, tools/qor-media/) keep their own
# builds: tools/dev/products.ps1. See docs/BUILDING.md.
#
# Names follow QOR-0009: QOR OS in prose, qor-os for this project, qor in code
# (qor:: namespace, qor_* targets, qor-* programs), QOR.* QML modules and
# QOR_* options.

cmake_minimum_required(VERSION 3.27)

project(qor-os
    VERSION 0.1.0
    DESCRIPTION "QOR OS: the operating system for players, game makers and creators, built with Qt 6"
    HOMEPAGE_URL "https://github.com/QOR-MATRIX/qor-os"
    LANGUAGES CXX
)

list(APPEND CMAKE_MODULE_PATH "${CMAKE_CURRENT_SOURCE_DIR}/cmake")
include(QorLocateQt)

option(QOR_BUILD_TESTS "Build unit and QML tests" ON)
option(QOR_BUILD_TOOLS "Build developer tools (qorctl, qor-simd)" ON)
option(QOR_BUILD_PLATFORM "Build the QPA platform theme and Lumen QStyle plugins" ON)
option(QOR_WARNINGS_AS_ERRORS "Treat compiler warnings as errors" OFF)
# The simulator is a development tool with no authentication and no real unlock
# (SECURITY.md). A device's image is built without it, and without qor-shell and
# the tests, which need it: Prism then has the system's own services or none.
option(QOR_BUILD_SIMULATOR "Build the simulated services (never in anything installed on a device)" ON)
option(QOR_BUILD_VM_INSTALLER "Build the guarded private VM installer (never a release-readiness claim)" OFF)
if(QOR_BUILD_VM_INSTALLER AND (QOR_BUILD_SIMULATOR OR WIN32))
    message(FATAL_ERROR "The private VM installer requires a Linux device build without simulated services")
endif()
# The two storefronts, on a catalogue signed with a throwaway key (docs/STORE.md). A choice of a build, never a release:
# tst_storefronts fails if a CI or release preset leaves it to a build folder's cache instead of turning it off, a device's
# image cannot have it, nothing built with it installs, and tools/ci/check_hardening.py fails a build folder that has it.
option(QOR_STORE_DEMONSTRATION "Compile in the Store's demonstration and its throwaway key (never in a release)" OFF)
if(QOR_STORE_DEMONSTRATION AND NOT QOR_BUILD_SIMULATOR)
    message(FATAL_ERROR "QOR_STORE_DEMONSTRATION is for development: a device's image is built without the simulator, "
                        "and never holds the demonstration's key.")
endif()
if(QOR_STORE_DEMONSTRATION)
    # Before any other install rule, so that nothing of such a build is installed: a release is what is installed.
    install(CODE "message(FATAL_ERROR \"This build folder has QOR_STORE_DEMONSTRATION on: it holds the Store's throwaway key, \"
                  \"and nothing built with it is installed. Configure the folder again with a preset that is not a \"
                  \"demonstration, which turns it off.\")")
endif()
# The QOR core is Rust, built by cargo (core/CMakeLists.txt, QOR-0003): on by
# default wherever cargo is installed.
find_program(QOR_CARGO cargo HINTS "$ENV{CARGO_HOME}/bin" "$ENV{HOME}/.cargo/bin" "$ENV{USERPROFILE}/.cargo/bin")
if(QOR_CARGO)
    option(QOR_BUILD_CORE "Build the QOR core from demiurge-chain at the pinned commit (needs cargo)" ON)
else()
    option(QOR_BUILD_CORE "Build the QOR core from demiurge-chain at the pinned commit (needs cargo)" OFF)
endif()
if(CMAKE_SYSTEM_NAME STREQUAL "Linux")
    option(QOR_BUILD_COMPOSITOR "Build the Prism Wayland compositor (Linux only)" ON)
else()
    set(QOR_BUILD_COMPOSITOR OFF CACHE BOOL "Build the Prism Wayland compositor (Linux only)" FORCE)
endif()

set(QOR_QT_MIN_VERSION 6.12)

# GuiPrivate (QWindowSystemInterface for the shell's --script runner, the QPA
# platform theme) is found here, not in a subdirectory: its dependencies (XKB on
# Linux) must be visible to every executable that links it indirectly. Private
# Qt API is used knowingly and pinned to the Qt version above.
set(QT_NO_PRIVATE_MODULE_WARNING ON)
find_package(Qt6 ${QOR_QT_MIN_VERSION} REQUIRED COMPONENTS
    Concurrent
    Core
    Gui
    GuiPrivate
    Network
    Qml
    Quick
    QuickControls2
    QuickEffects
    QuickLayouts
    QuickShapes
    RemoteObjects
    ShaderTools
    Svg
    Graphs
    Multimedia
)

# The Store verifies signatures with the platform's crypto: CNG on Windows,
# OpenSSL's libcrypto elsewhere. Found here so every target that links
# qor_store sees the imported target.
if(NOT WIN32)
    find_package(OpenSSL 3 REQUIRED COMPONENTS Crypto)
endif()

qt_standard_project_setup(REQUIRES ${QOR_QT_MIN_VERSION})

# All QML modules land in one import directory so qmllint, qmlls and the
# Qt Quick tooling see the same module layout the runtime does.
set(QT_QML_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/qml")
# .qmlls.ini files are written into the source tree and point at this build.
# Turn this off for secondary builds of the same checkout (for example a WSL
# build of a Windows working tree) so they do not repoint the editor.
set(QT_QML_GENERATE_QMLLS_INI ON CACHE BOOL "Write .qmlls.ini files for qmlls into the source tree")

include(QorCompilerSettings)
include(QorHardening)
include(CheckBootBranding)

add_subdirectory(kit)
add_subdirectory(audio)
add_subdirectory(input)
add_subdirectory(services)
add_subdirectory(store)
if(QOR_BUILD_SIMULATOR)
    add_subdirectory(sim)
endif()
add_subdirectory(apps)
add_subdirectory(setup)
option(QOR_PRISM_LOCAL_LOGIN "Build the installed Fedora local-login session" OFF)
if(QOR_PRISM_LOCAL_LOGIN AND (QOR_BUILD_SIMULATOR OR NOT CMAKE_SYSTEM_NAME STREQUAL "Linux"))
    message(FATAL_ERROR "Local login requires a Linux device build without the simulator")
endif()
add_subdirectory(prism)
if(QOR_PRISM_LOCAL_LOGIN AND NOT TARGET prism)
    message(FATAL_ERROR "Local login requires the device Prism compositor target")
endif()

option(QOR_BUILD_SDK_EXAMPLE "Build the in-tree Hello Lumen starter" OFF)
if(QOR_BUILD_SDK_EXAMPLE)
    add_subdirectory(sdk/templates/qor-app)
endif()

if(QOR_BUILD_CORE)
    add_subdirectory(core)
endif()

if(QOR_BUILD_TOOLS)
    add_subdirectory(tools/branding)
    add_subdirectory(tools/qorctl)
    add_subdirectory(tools/gamepads)
endif()

if(QOR_BUILD_PLATFORM)
    add_subdirectory(platform)
endif()

if(QOR_BUILD_TESTS AND QOR_BUILD_SIMULATOR)
    enable_testing()
    add_subdirectory(tests)
endif()

include(QorSummary)

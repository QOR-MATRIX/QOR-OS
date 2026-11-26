The **Hello Lumen** example uses the QOR.Kit and QOR.Services preview APIs from the same checkout. No standalone SDK version has been released.

## Open Settings
`Intents.openApp(id, args)` requests an application by its registered ID. The explicit ID wins. Optional arguments are copied and the caller's object retains its original values. The receiver decides whether it can open that application. A standalone first frame does not prove delivery by a running shell.

## Style and input
Import `QOR.Kit` for `Theme`, spacing and text styles. Use Qt Quick Controls for keyboard traversal, accessible names and activation. Respect `Theme.reduceMotion`. The native Lumen style and static Kit resources must be linked when embedding the template.

## Compatibility
Preview APIs follow the repository revision. Keep application IDs stable. Review the matching headers and QML module declarations before migrating. [Build Hello Lumen](/developers).

# Editor TSDK Path

One committed `js/ts.tsdk.path` in `.vscode/settings.json` that starts the TypeScript 7 language server on Windows, macOS and Linux alike.

The committed value is the Windows build's path, installed on Windows only; the [monorepo-tooling](../../../specs/architecture/monorepo-tooling/design.md) editor paragraph holds how it works and why it holds on Windows alone.

## Why deferred

- One committed settings file cannot name a different path per platform for the VS Code extension, so the choice is between platforms, and the Windows path is the only one that works today. Committing `tsrs/tsdk` instead would remove a working language server from Windows to give macOS and Linux a path that still starts no `tsgo` language server.
- The setting is the same one-line replacement the day upstream ships one path, so designing a per-platform mechanism first buys nothing.

## Revisit when

[oxc-project/tsrs#970](https://github.com/oxc-project/tsrs/issues/970) ships a `tsgo.exe` in `tsrs/tsdk`. Then `js/ts.tsdk.path` takes that path, the `@TODO` and the Windows-only sentences in the settings comment and the monorepo-tooling spec go, and the path is checked to name an installed file on Windows, macOS and Linux.

## Cheaper interim

The Windows path stays committed, with its comment and the spec paragraph saying which platform it serves.

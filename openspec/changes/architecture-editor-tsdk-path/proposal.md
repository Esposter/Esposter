## Why

`.vscode/settings.json` sets `js/ts.tsdk.path` to `./node_modules/@tsrs/win32-x64` for every platform. The lockfile marks that package `os: [win32]`, so pnpm installs it only on Windows. On macOS and Linux the TypeScript 7 extension resolves a path that is never installed and no `tsgo` language server starts. The monorepo-tooling spec states that macOS and Linux use `node_modules/tsrs/tsdk`, so the committed value contradicts the documented intent.

The path is Windows-only because `node_modules/tsrs/tsdk` does not yet carry a `tsgo.exe` (oxc-project/tsrs#970). One committed file cannot name a different path per platform for the VS Code extension, so the choice is between the two platforms until upstream ships one path for all of them.

## What Changes

- Decide how the shared editor setting resolves on each platform: one path that works everywhere once upstream ships it, or a per-platform mechanism the repo can commit.
- Until then, the editor path and its comment in `.vscode/settings.json` say which platform the committed value serves, and the monorepo-tooling spec says the same.

## Impact

- `.vscode/settings.json` and `openspec/specs/architecture/monorepo-tooling/design.md` (the editor paragraph) are the files this change touches.
- No runtime, build or test behaviour changes.

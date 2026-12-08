## 1. The editor's TypeScript path

- [ ] 1.1 Choose the editor path for macOS and Linux as the repo's shared setting, and set `js/ts.tsdk.path` and its comment in `.vscode/settings.json` to match. Verify: the value names a path pnpm installs on each platform the setting serves, checked by reading the lockfile's `os` field for that package and the comment says which platform the value serves.
- [ ] 1.2 Bring the monorepo-tooling spec's editor paragraph in line with the choice made in 1.1. Verify: the paragraph names the same path as `.vscode/settings.json` and cites no path the lockfile does not install on its platform.
- [ ] 1.3 [when oxc-project/tsrs#970 ships] Replace the Windows-only path with the single path upstream provides and drop the @TODO. Verify: the path names an installed file on Windows, macOS and Linux, and the @TODO line is gone.

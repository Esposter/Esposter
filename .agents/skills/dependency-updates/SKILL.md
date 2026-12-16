---
name: dependency-updates
description: Apply when updating package versions, taking a major, bumping a GitHub Action or the node version, or editing renovate.json.
---

# Dependency Updates

Dependency versions live in the `catalog:` section of `pnpm-workspace.yaml` at the repo root (a forced transitive version in its `overrides:` block). Individual `package.json` files reference them with `catalog:` — never edit version numbers there. The one exception is a manifest with an npm lockfile beside it: a plugin installed through npm cannot resolve `catalog:`, so `genshin-persona` writes its own ranges, including the `@typesafe-ai/sdk` and `citty` its catalog entries also hold, and the outdated report exempts every such manifest (`openspec/specs/infra/claude-interface/persona-plugin/README.md`).

**Renovate writes versions; people write policy.** Every version the repo declares is reached by Renovate — the catalog and `overrides:`, `.node-version`, `packageManager`, every action under `.github/` — and a minor or patch merges on green without a person in the loop, and a major waits for one. The two exceptions are the Settled list's pnpm bump and the node pin's major, moved by hand (`references/node-major.md` for when). What a person owns is `renovate.json`'s `packageRules`: every cap, disable, group and read-before-merge is one rule there with a `description` that is the reason, and **`pnpm outdated:dependencies` reads the same rules**, so a version the bot would not propose is listed as held rather than as a bump to take. Policy written anywhere else — a range trick in the catalog, a note in this skill alone — is policy the bot cannot read. Which rules exist and what each manager reaches is `references/renovate.md`.

## Settled — do not re-propose

- **Holding a pnpm bump for a person.** A pnpm bump is always taken by the hand pass, its features audit in the commit body, never left as a PR that waits for a read.
- **Switching off what a major turns on by default** to keep the bump behaviour-preserving. New defaults are adopted; only a breakage the audit found earns an opt-out (`references/major-upgrades.md` §3).
- **A confirmation gate before `pnpm refresh:lockfile`** (step 3 of `references/bumping-by-hand.md`). Its process kill is the precondition the delete needs on Windows, everything it ends is a restartable process of this repo's own, and a pass runs unattended — a gate turns it into one that stops to ask a question whose answer is yes. The trade is written at that step, and a review finding asking for the gate is answered with this line.
- **Raising `minimumReleaseAge` above `0`, in pnpm or Renovate.** Being on the freshest version is the point, and a quarantine turns one clean pass into a partial one (`references/renovate.md`).
- **Lifting or lowering `:prConcurrentLimit10`, or honouring `:prHourlyLimit2`.** The hourly limit only delays a decided bump; ten branches in flight bounds one run against the shared runners (`references/renovate.md`).
- **Narrowing `pnpm refresh:lockfile`'s process kill to the processes holding the binaries.** That needs handle enumeration through the Restart Manager API, and the workspace-wide kill is the deliberate trade (`references/bumping-by-hand.md`).
- **Setting `rebaseWhen: "conflicted"` on the Renovate branches.** A branch rebased only on conflict merges on a verdict about a queue it no longer matches (`references/renovate.md`).
- **A CLI a workflow, a review session or a package script needs runs as `pnpm dlx` of its latest release, never a catalog pin.** Renovate merges each release on green anyway, so a lock pin buys nothing, and it puts the CLI's native binary into every install, CI's jobs included. The review session's rule, which the warmup shares, is `scripts/src/services/review/constants.ts`. `generate-pwa-assets` in `apps/web` is the package-script case: a person runs it by hand, its output is the committed `public/pwa` icons, and no workflow or secret reaches it.
- **A scan or test that fails on a store package's undeclared runtime import.** Built files carry the same text in comments, templates and lazy optional requires, so the scan's exceptions grow with every bump; an editor's `Cannot find package` is the signal, answered by one `packageExtensions` peer (`openspec/specs/architecture/monorepo-tooling/design.md`, "Dependency installs").
- **Splitting a hand pass into one commit per major.** A pass is one commit whose body carries a section per major; the split bought a per-package revert this repo never performs and cost a hand-reconciled lockfile per commit (`references/major-upgrades.md` §5).

## Rules

- **A bump starts from the bot's own CI**: read the failed log of the dependency's Renovate branch to learn what is red and whether it is a small migration to take together with the bump, a follow-through, a failure the base already has, or a hold (`references/bumping-by-hand.md`, "First: what the bot's CI already found").
- **A bump ahead of the bot takes Renovate's path** — `pnpm outdated:dependencies`, the catalog edit keeping its `^`, `pnpm refresh:lockfile`, and the outdated check again until it passes (`references/bumping-by-hand.md`).
- **A major — a red row in `pnpm outdated:dependencies`, or the PR Renovate opens because it never automerges one — owes an audit whose record is the commit body**: the notes read from the tag, every breaking bullet answered by a grep, every release in between read, and the features weighed against what the repo hand-rolled in their absence (`references/major-upgrades.md`).
- **Our own exports a major forces out land as a `refactor`, never with a `feat!` or `BREAKING CHANGE:` footer**, since every package is experimental (`openspec/specs/architecture/monorepo-tooling/design.md`, Stability); the audit's breaking bullets are the upstream's.
- **A pnpm bump owes the features half of the major audit in its commit body** (`references/pnpm-bumps.md`).
- **A GitHub Action is pinned to the tag's dereferenced commit SHA** — `uses: <owner>/<action>@<commit-sha> # v<version>`, never the annotated tag object, which Actions cannot resolve (`references/github-actions.md`).
- **`.node-version` is the one node pin, never hand-edited**; every node floor a manifest declares (`engines.node`, `devEngines.runtime`, a plugin's own included) is `>=` that pin and moves with it through `pnpm update:node [version]`, never by hand, and so does the root entry of a `package-lock.json` beside one (`references/updating-node.md`).
- **Renovate's `node` group bumps the pin with `@types/node`, inside the pinned major** (`references/updating-node.md`). A new major waits for the checklist that every environment can run it (`references/node-major.md`).
- **A bump owes what it moves beyond the version, in the same commit** — the `@TODO`s linking the package, the UnoCSS snapshot, and every library package rebuilt so `inlinedDependencies` and the bundle sizes land with it. The rebuild, the size record's regeneration (`build`'s `references/dist-size.md`), and the check after it are one ordered sequence (`references/bump-follow-through.md`).
- **A dependency that imports a package it does not declare is named a peer in `pnpm-workspace.yaml`'s `packageExtensions`**, optional where only an optional feature imports it, and verified by a plain Node `import()` of its file from the store path after `pnpm i` (`openspec/specs/architecture/monorepo-tooling/design.md`, "Dependency installs").
- **A hold or workaround follows a read of the tool's own options** for a switch that adopts the change (`references/holding-a-dependency.md`).
- **A hold is a `packageRules` entry naming the packages exactly, its reason the `description`**, paired with the catalog range that stops the same bump for pnpm (`references/holding-a-dependency.md`).
- **Every catalog entry has `^`, a prerelease included**, except the tilde or exact pin a hold pairs with its rule and an alias onto a dist-tag (`references/caret-rules.md`).
- **A release shipped only under another package's name is an `npm:` alias onto its dist-tag**, moved by `pnpm refresh:lockfile` and back to a caret range when it reaches `latest` (`references/dist-tag-aliases.md`).
- **A Nuxt pre-release that is not a nightly disables every module declaring `^<major>.0.0`**, since kit normalises only a nightly's version before `semver.satisfies`: `@pinia/nuxt` went silently, with a warning, and every `defineStore` import with it. `apps/web/configuration/moduleCompatibility.ts` holds the hook that accepts such a version, and its `@TODO` retires it; a bump to a Nuxt pre-release is checked by `nuxt prepare` printing no "is required but currently using" line.
- **An `overrides:` entry is a temporary force of a transitive dependency**, removed when upstream catches up (`references/overrides.md`).
- **`tsrs` and the vitest pair update normally**, each with something a bump watches (`references/tracked-issues.md`).
- **A new dependency is the current generation, checked before it enters the catalog** — against the `rou3`, `ufo` and `defu` the installed `h3`, `nitro` and `nuxt` use, and its npm page for a successor; `scripts/src/workspace/packages/deprecatedPackages.test.ts` and `supersededPackages.test.ts` enforce what npm and the superseded map record.
- **Which manifest lists a dependency, and what removing a library owes, are the `build` skill's** (`references/dependency-placement.md`).

## Reference pages

- `references/bumping-by-hand.md` — when taking a bump ahead of Renovate, reading what a Renovate branch's CI found, or the first `pnpm` command dies in `postinstall`.
- `references/major-upgrades.md` — when a red row appears in `pnpm outdated:dependencies`, or Renovate opens a major PR.
- `references/pnpm-bumps.md` — when `packageManager` moves.
- `references/github-actions.md` — when bumping an action to a new release.
- `references/updating-node.md` — when the node version moves, or a sandbox cannot run the new pin after it did.
- `references/node-major.md` — when a new node major ships, a runtime the repo ships to gains one, or the question is whether the pin should move up.
- `references/bump-follow-through.md` — when any bump lands, before committing it.
- `references/holding-a-dependency.md` — when a bump has to be stopped, or a package is listed as held.
- `references/caret-rules.md` — when adding, removing or questioning a catalog entry's `^`, `~` or exact pin.
- `references/dist-tag-aliases.md` — when a release ships only as another package's nightly, or the outdated report labels a row with a tag.
- `references/overrides.md` — when adding or removing an `overrides:` entry.
- `references/tracked-issues.md` — when bumping `tsrs`, `vitest` or `@vitest/coverage-v8`.
- `references/renovate.md` — when editing `renovate.json`, or checking why the bot proposed nothing for a dependency.

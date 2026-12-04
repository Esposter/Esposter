# Authoring a Custom Oxlint JS Plugin

Read when a repo convention has no off-the-shelf rule and a custom one is being considered.

The repo authors its own oxlint rules as **JS plugins** (`jsPlugins` in `oxlint.config.ts`) — for repo-specific conventions no off-the-shelf rule covers. Only viable for **purely syntactic** rules: oxlint JS plugins get no type information, so anything needing the type checker cannot be authored here (`SKILL.md`, "No type-aware rule of our own runs").

## What earns a plugin

A plugin's cost is not writing it. It is **what has to change when the repo changes** — a new file, a new helper, a new folder, a renamed function. A rule that stays correct through all of those costs nothing after it lands; a rule that needs an edit to its config or its exemption list to stay correct is a roster, and a roster fails silently the first time nobody makes that edit: the new site is reported as a violation, or worse, exempted by a name that no longer means what it did. So the question is never "can this be decided syntactically" alone — it is whether it can be decided **with no list the repo has to keep in step**.

```mermaid
flowchart TD
  RECUR{"has a review or sweep written this finding twice?"} -->|"no"| REVIEW["stays a review rule in its owning skill"]
  RECUR -->|"yes"| TYPES{"does deciding it need types, or another file?"}
  TYPES -->|"types"| REVIEW
  TYPES -->|"another file"| SCRIPT["a tested sweep script under scripts/src/sweeps/"]
  TYPES -->|"neither"| ROSTER{"can it name every exception without a list that grows with the repo?"}
  ROSTER -->|"no — paths, helper names, suffixes"| REVIEW
  ROSTER -->|"yes"| STOCK{"does an existing rule or a no-restricted-syntax selector already say it?"}
  STOCK -->|"yes"| CONFIG["enable it in oxlint.config.ts — zero code"]
  STOCK -->|"no"| PLUGIN["write the plugin, fixture suite first"]
```

The gates, in the order the tree asks them:

- **Twice, not once.** One instance is a fix. The same class found in two consecutive units is the `sweeps` skill's signal (`references/handing-to-an-enforcer.md`) that the convention cannot survive on being remembered, and it is the only thing that opens this tree. A reason repeated across disable directives is the same signal from the other side: the census (`pnpm ai:sweep:directives`) ranks them, and a cluster whose reason says the rule misreads the code is a rule to fix, by an option, a scope or a rule of our own, tried in that order.
- **Types or a second file end it here.** A plugin sees one file's syntax and nothing else. A whole-repo question (consumer counts, constant scope, a helper that exists twice) is a tested script under `scripts/src/sweeps/` run as `pnpm ai:sweep:<scan>`; a question about a value's type is a review catch, and the SKILL says why no type-aware rule comes back.
- **The roster gate is the one that fails.** The only lists a plugin may carry are ones the repo cannot outgrow: the **construct's own domain** as a scope (`**/*.vue` for a props rule, `apps/web/server/**` for an emitter rule — stated in the plugin header, never a path list chosen for how much of it is clean), the **mechanism's own definition sites** (the two files that _are_ the alert route, the guards that construct the error), and a **library's vocabulary** (`Promise.all`, the neverthrow primitives). A list of the repo's own helper names, a suffix convention, or a folder test is a roster: it is right on the day it lands and wrong the first time a helper is added without it. A convention whose exceptions can only be stated that way is a judgement rule and stays with review.
- **Stock before custom.** `no-restricted-syntax`, `no-restricted-imports`, `no-restricted-globals` and `no-restricted-properties` each take a selector or a name and a message, and the selector-ban lists under `scripts/src/services/oxlint/selectorBan/syntaxes/` already hold many. A ban an AST selector can spell is an entry in one of those lists, and an entry needs no plugin code, no re-verification after an `oxlint` bump and no header. Its proof is a fixture row in the colocated `<list>.test.ts` beside the list it joins, run by `setupSelectorBanSuite` (`scripts/src/services/oxlint/selectorBan/setupSelectorBanSuite.test.ts`), which lints each fixture through the selector-ban plugin — so a selector that does not parse, or a list whose scope does not reach the fixture's path, fails there rather than passing silently.

A plugin that passes every gate is still re-read against them when its scope is next touched: an exemption added to make a new site pass is the roster gate failing after the fact, and the answer is the same as it would have been on day one.

## Each plugin against the gates

Every local plugin passes the roster gate on the names it reads. The list column says which of the three permitted lists each plugin's names come from, so a new exemption that fits none of them is a roster arriving. Where a plugin rule stands in for a stock rule, the stock rule is `"off"` in `oxlint.config.ts` and no two rules report one finding: `sorting` replaces `sort-keys` and `sort-imports`, `annotations` replaces `typescript/no-inferrable-types`, `post-message` replaces `unicorn/require-post-message-target-origin`, and `sequential-loops` replaces `no-await-in-loop`.

| Plugin                                                            | The names it reads                                                                                                                           |
| :---------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------- |
| `annotations`                                                     | the compiler's: the initializers `isolatedDeclarations` cannot type alone                                                                    |
| `comments`                                                        | the convention's own: the four directive kinds and the formatter's print width                                                               |
| `error-alert`                                                     | the mechanism's sites: `createErrorAlert.ts` and `errorLink.ts`, off by override                                                             |
| `error-handling`                                                  | the mechanism's own primitives (`withFinalizer`, `withFinalizerAsync`) and the release words the libraries use (`close`, `end`, `terminate`) |
| `immutability`, `literal-union`, `pass-through-helper`, `sorting` | none: each reads the shape alone                                                                                                             |
| `naming`                                                          | the convention's function prefixes, and `SITE_NAME`'s one definition site                                                                    |
| `pinia`, `pinia-store`, `setup-scope`, `template-ref`             | the libraries': Pinia's, Vue's and Nuxt's own API names                                                                                      |
| `post-message`                                                    | the DOM's window receivers                                                                                                                   |
| `props-interface`                                                 | the construct's domain, `**/*.vue`                                                                                                           |
| `routing`                                                         | `RoutePath`'s values, read off it rather than listed                                                                                         |
| `selector-ban`                                                    | none of its own: each list under `selectorBan/syntaxes/` is configuration with its own scope                                                 |
| `sequential-loops`                                                | the sequential-loops page's shapes                                                                                                           |
| `testing`, `test-values`                                          | Vitest's suite callees and the language's clocks and `Temporal` types                                                                        |
| `trpc-procedure`                                                  | the convention's query verbs and the language's prototype keys                                                                               |
| `value-set-map`                                                   | TypeScript's own utility types                                                                                                               |

## A third-party plugin loads only without ESLint's runtime

Pinia's rules run in the local `pinia` plugin (`scripts/src/oxlint/pinia.ts`), not a package: `eslint-plugin-pinia` imports `@typescript-eslint/utils`, which requires `eslint` at load. A third-party plugin is listed in `oxlint/jsPlugins.ts` by package name, as a root `devDependency`, only when its rules read a script's syntax and it loads without ESLint's runtime. Its rules are named `<meta.name>/<rule>` like ours, and each is enabled in `oxlint.config.ts` with its severity, since no preset supplies them. A rule that listens on a template's nodes has no oxlint form, because oxlint hands a plugin no template: it belongs to vize's template pass (`vite/vueOptions.ts`). A rule over a non-JS language such as JSON is a workspace test instead (`references/json-linting.md`).

## Writing one

- A plugin is a **TypeScript** entrypoint at `scripts/src/oxlint/<plugin>.ts` — the `definePlugin` call and the header, nothing else — with each rule and helper in its own file under `scripts/src/services/oxlint/<plugin>/` and its types under `scripts/src/models/oxlint/<plugin>/` (the `file-organization` skill, `references/scripts-layout.md`), so the root typecheck covers them and oxlint loads the entrypoint directly via Node type-stripping. Author them with `@oxlint/plugins`: `definePlugin`/`defineRule` (their sole purpose is inference — visitor handler params like `AwaitExpression(node)` type themselves, so **never annotate them inline**), and the `ESTree` namespace / `Context`/`Plugin` types for standalone helpers. There is no node-type value set — `node.type === "CallExpression"` literals are the discriminants, checked against `ESTree` so a typo won't compile. `@oxlint/plugins` and `oxlint` are catalogued as a caret pair and bumped together by Renovate (the `dependency-updates` skill) — the repo tracks latest rather than pinning, so a hand bump keeps the two entries in step.
- Put the `.ts` in `scripts/src/oxlint/`, which the root config reads `jsPlugins` off, so it needs no entry; enable the rule under `rules` (or a scoped `overrides` entry) as `<meta.name>/<rule>`.
- **Every plugin is paired with a fixture suite that drives the real binary** — a rule with no suite is a rule nothing proves still fires. `setupPluginSuite` is the harness that runs one over its fixtures, in a single `beforeAll` pass shared by every fixture in the file. `scripts/src/oxlint/` is the set; each entrypoint's header states which convention it enforces, which spec or skill owns that convention, and which of the three permitted lists its scope is — the construct's domain, the mechanism's sites, or a library's vocabulary.
- **A rule is on for the whole tree unless the construct it reads only exists in part of it**, and the violation list an unscoped run reports is cleared in the change that lands the rule — never scoped to the clean paths as a rollout stage, since nobody comes back to widen it and the rest of the tree reads as covered (the `sweeps` skill, `references/handing-to-an-enforcer.md`). **Scope with `overrides`** only when a rule genuinely applies to part of the tree — e.g. `trpc-procedure/no-hand-rolled-error` is scoped to `apps/web/server/**/*.ts` and turned off for the guards that are its sanctioned home. `overrides` objects reject unknown keys — no `"//"` comment field; document intent in the plugin file's header instead.
- The plugin runs in oxlint's single root pass on every lint, so its cost is paid on each run (`references/rule-cost.md`). **The JS plugin API is alpha and not subject to semver** — re-verify every plugin after an `oxlint` bump (plant a violation and confirm it still fires); a contract change silently drops the rule while CI stays green.
- The plugin file is itself linted by the repo's own oxlint pass (it lives under `scripts/`), so it must pass that pass like any other file under the repo's conventions.
- Verify a new plugin empirically before wiring it in: run it over the whole repo to measure false positives, and plant a violation in a matching path to confirm it actually fires under the real config (a mis-scoped `files` glob or wrong rule name fails silently to zero hits). A scan config placed outside the repo resolves its `overrides` globs and `ignorePatterns` against its own directory, so it reports every file as unscoped — write the scratch config at the repo root and delete it after.

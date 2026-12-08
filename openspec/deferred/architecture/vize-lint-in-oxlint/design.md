# Vize Lint In Oxlint

One lint command and no separate `lint:vue` job: `oxlint-plugin-vize` runs Vize's Patina rules inside oxlint's own pass, so `vp lint` would check a component's template and script together.

Today `vize lint "**/*.vue"` is its own pass beside oxlint (`vite/checkTasks.ts`), because oxlint reads only a component's script and Vize reads the whole component, its template included. The plugin bridges the two through oxlint's JS plugin system, with rules named `vize/<rule>` in `oxlint.config.ts` and options in the array form, so the per-path `vue:` entries in `vite/vueOptions.ts` would become oxlint overrides.

## How it would work

```mermaid
flowchart LR
  OX["oxlint pass"] --> NATIVE["native rules"]
  OX --> JSP["JS plugins"]
  JSP --> SEL["selector-ban"]
  JSP --> VZ["oxlint-plugin-vize"]
  VZ --> PAT["Patina: template + script rules"]
```

- The plugin is installed beside oxlint and listed in `jsPlugins`; the Vue rules move from `vite/vueOptions.ts` to `vize/vue/*` and `vize/script/*` entries, the template ban lists (`vite/services/*`) as their `vue/no-restricted-syntax` options.
- `lint:vue`, `lint:packages:vue` and the Vue half of the two `lint:fix` tasks are deleted, and CI loses one job.
- `vize fmt` stays. The plugin is a linter: oxfmt cannot format a component, so `format:check:vue` and the pre-commit component formatter are untouched.
- A script ban scoped to the Vue packages (`getCurrentInstance`, the watch effects, the Phaser emitter) could become a `vize/script/*` rule in the same pass, with no list to restate, since no other override sets those rules (`scoped-name-bans-native`).

## What a probe found

Run against the repository's oxlint with the published plugin:

| Case                                              | `vize lint`                    | Plugin inside oxlint                     |
| ------------------------------------------------- | ------------------------------ | ---------------------------------------- |
| a script rule in a plain `.ts` file               | reported                       | reported                                 |
| a script rule in a component                      | reported                       | reported                                 |
| a template rule in a component with a `<script>`  | reported, on the template line | reported, on the start of the `<script>` |
| a template rule in a component with no `<script>` | reported                       | **not reported**                         |

## Why deferred

- **A component with no `<script>` is silently skipped** ([vize#7005](https://github.com/ubugeeei-prod/vize/issues/7005)). About one component in fifty has none, and those are the template-only ones, so a ban a template reads would pass there with no report. Adding an empty script block to each only to be linted is a workaround for the plugin, not a change this repository should carry.
- **A template diagnostic lands on the start of the `<script>`** ([vize#7004](https://github.com/ubugeeei-prod/vize/issues/7004)). A finding then points at the wrong line, and a disable directive written beside the template markup no longer sits where the report is.
- **The plugin is slower than the pass it would replace.** Three script rules through it made a pass over the repository about an order of magnitude longer than an empty oxlint pass, and several times longer than `vize lint` running the same rules over the same files. The oxlint job is the lint's critical path, so folding would lengthen the longest job to remove a short one.
  - **Where the time goes**, over a thousand 300-line files on Windows with one rule: oxlint alone is the smallest part; any JS plugin, an empty one included, adds about three times that, because oxlint hands the file's syntax tree to JS; the plugin then adds about as much again. `selector-ban` already pays the first addition, so a second plugin beside it pays only the plugin's own part. Reading the plugin's source, the plugin's own part includes one `fs.readFileSync` and up to two `fs.statSync` calls per file, although oxlint already holds the text; replacing them in a scratch copy removed roughly half of the plugin's own part. The rest is the native lint call. The reproduction and a draft issue are not in the repository; an upstream issue, once the user files it, is the link to add here.
- **The plugin is alpha.** Its guide calls the integration early and its type-aware exports experimental.

## Revisit when

Both issues are closed **and** a pass with the Vue template rules enabled through the plugin is not slower than the separate `vize lint` job it would remove. Either alone keeps the separate pass.

## Cheaper interim

The separate `lint:vue` pass, which is fast and already in CI; `vite/checkTasks.ts` carries the `@TODO` that `pnpm ai:todos:report` lists, so the issue's closing shows in the next report.

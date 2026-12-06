# Source exports

Read when a specifier has to survive being bundled by a sibling, or when deciding what the `source` export condition reaches. The rule itself is in `SKILL.md`, with the `Settled` lines that stop its rejected variants being re-proposed; this page is what the `source` arm reaches and what each opt-in does.

## What it buys: source exports

`getTsdownConfiguration` sets `exports: { devExports: SOURCE_CONDITION }` for every package — no package declares it — and workspace consumers then resolve **source**:

- No rebuild between an edit and a **package** consumer seeing it — the "stale dist mimics a failed fix" trap is gone from every package's tests.
- A fresh clone typechecks and tests the packages without building them first.
- Go-to-definition, breakpoints and stack traces land on real source rather than a bundled declaration.
- Typecheck sees real types, so anything a declaration bundler would flatten or widen surfaces immediately.

**Pass the condition name, never `true`.** `devExports` takes `boolean | string`, and the two do very different things:

```jsonc
// devExports: SOURCE_CONDITION — every consumer that opts in gets source, everything else gets the build.
"exports": { ".": { "source": "./src/index.ts", "default": "./dist/index.js" } }

// devExports: true — every condition points at source. Node gets TypeScript.
"exports": { ".": "./src/index.ts" }
```

Node's own ESM loader cannot read that second shape: it resolves no extensionless relative specifier, so a generated barrel's `export * from "./models/Foo"` fails outright. Nitro's prerender imports the built server through that loader, and Pulumi runs the infrastructure program's `dist` through it, so both die — and the workarounds cost more than the feature is worth. Inlining into the Nitro server has to cover **every** workspace package rather than the source-exporting ones, because a `dist` sibling externalizes its own siblings, and the Pulumi program has to vendor its siblings, which multiplies its bundle by an order of magnitude. Both are standing configuration that a new consumer has to remember. A `default` arm costs none of it, because nothing has to be configured to stay working.

**The condition is `source`**, the ecosystem's own spelling — Parcel and Metro resolve it, and it is what a workspace-source arm is called wherever one exists. Don't namespace it: a repo-prefixed name only protects against a stranger's resolver matching the arm, and no published package has one, because tsdown writes a `dist`-only map into `publishConfig.exports`.

These places opt in, and they are the whole mechanism:

| Where                                  | How                                                                                  | Reaches               |
| :------------------------------------- | :----------------------------------------------------------------------------------- | :-------------------- |
| `tsconfig.base.json`                   | `customConditions: [SOURCE_CONDITION]`                                               | every package         |
| `getVitestConfiguration`               | `resolve.conditions` and `ssr.resolve.conditions`                                    | every package's tests |
| `apps/web/vitest.config.ts`            | the same two, set on the result of `defineVitestProject`                             | the app's tests       |
| `apps/web/configuration/typescript.ts` | `customConditions` on `tsConfig`, which Nuxt carries into each tsconfig it generates | the app's types       |

Vite keeps one set of conditions per environment, and `resolve.conditions` reaches only the client one, so a test in the node environment resolves a sibling's source only when `ssr.resolve.conditions` names the condition too; both are set. `resolve.conditions` **replaces** Vite's defaults rather than adding to them, which is why `getVitestConfiguration` spreads `defaultServerConditions` back in — dropping `module` and `node` silently re-resolves half the dependency tree. The tsconfig and the app's configuration spell the condition as a literal — JSON cannot import `SOURCE_CONDITION`, and the app's configuration loads before `@esposter/configuration` is built — so a rename would leave every tool silently resolving `dist`; `packages/configuration/src/services/constants.test.ts` and `apps/web/configuration/typescript.test.ts` hold each copy to the constant.

**The app is split on purpose, and the split is the thing to know.** Its Nuxt tsconfigs and Nitro's carry the condition, so everything that reads types — `typecheck`, the editor, go-to-definition — resolves a sibling's source. **Everything that runs does not**: neither Nuxt's Vite build nor Nitro carries it, so `build` resolves every sibling's `dist` and the server bundle keeps externalizing them instead of pulling every package's TypeScript into one graph. That is a trade, not an oversight: source would hand the build `vue-phaserjs`'s TypeScript, which is exactly what breaks below. The app's Vitest project is the exception, because a test bundles nothing: `defineVitestProject` takes only the `test` options of `getVitestConfiguration`, so the app's configuration sets both conditions on its result, which is what lets a changed-file run reach the app's tests through a package's imports.

The consequences get rediscovered as bugs if this is not read first:

- **A package edit is invisible until that package is rebuilt.** For the app, a stale `dist` mimics a failed fix. From `apps/web`, `pnpm dev` runs the root `build:packages` vp task first, then starts `nuxt dev`: an unchanged tree replays from vp's cache, and a changed one rebuilds, so a package edit reaches the page on the next start. The app's `test` script runs the same task before Vitest starts. A page failing on `Cannot find module '<package>/style.css'` (or any other `dist` path) is a package whose build is failing, with its error printed at the start of `nuxt dev`. The CSS is only the first file the app asks for.
- **Typecheck and build can disagree.** In the app, `typecheck` and its tests read a sibling's source while `nuxt build` reads the sibling's last-built `dist`, so an unbuilt package edit is visible to one and not the other. A package's own build externalizes its siblings and never reads their `dist`. That is the cost of the arrangement, not a defect in it.

**Finishing the split — putting the condition on Vite and Nitro too — is not wanted.** It is the obvious-looking fix for both consequences above and it is a bad trade: every workspace package's TypeScript joins one Rollup graph, the server bundle stops externalizing its siblings, and `vue-phaserjs` breaks outright, because its stores rely on `defineStore`/`ref` injected by its own build's `unplugin-auto-import` and the app's `configuration/imports.ts` explicitly excludes that package from Nuxt's auto-import transform (a rolldown bug). Reach for a rebuild, not for `resolve.conditions`.

`publint` and `attw` still gate the published shape, because both read `publishConfig.exports`, where tsdown writes the `dist`-only map.

**A shape only the workspace reads gets a source-only arm, never a copy.** When a sibling's tooling reads values a package's dev surface hands back (the scripts reading what `genshin-world`'s parity page answers), the package adds the arm through tsdown's `customExports`, skipped when `isPublish` is set, so the workspace map carries `"./parity/*": { "source": "./parity/*.ts" }` and the published one does not. The consumer imports types only, which the `source` condition resolves at typecheck and nothing loads at run time. A value the consumer reads at run time cannot come from that arm, since a plain `node` run takes the default condition and finds no entry for it: the package re-exports it from a built entry the consumer already loads (`genshin-world/sceneExport` for the witness targets), so the consumer never keeps a twin of the value, the copy that drifts. The module that entry re-exports lives under `src`, since a built entry reaching `parity/` ships the builder's absolute path into `dist`; oxlint's `PARITY_IMPORT_PATTERN` refuses the import from any built module.

**A build that vendors a sibling vendors its source.** Rolldown reads `customConditions` from the tsconfig it is handed, so a self-contained bundle pulls its siblings' TypeScript rather than their `dist`, so the two rules it forces are in `references/tsconfig-presets.md` and `references/self-alias.md`.

What follows is easy to get wrong:

- **A `dist` sibling externalizes its own siblings.** A package's build emits its sibling's bare specifier, so whatever resolves _that_ decides which arm it gets. This is why the `default` arm has to exist rather than being handled at the consumer: every hop resolves independently.
- **Never point a condition-less export at source to "make it simpler".** The failure lands in Nitro's prerender or a `pulumi preview`, a phase away from the change that caused it, naming a module path nobody edited.
- **A plain-TypeScript consumer of a Vue package's source includes that package's `auto-imports.d.ts`.** The package reaches `ref`, `shallowRef` and `onUnmounted` as globals its own auto-import declares, so a consumer whose tsconfig lacks them reports `Cannot find name` in the package's composables — `scripts/tsconfig.json` lists `genshin-world`'s for this. The app's client project needs none, since Nuxt declares the same globals there; its server and shared projects declare none, so a module they import must never reach a package's components. The package's own lean entry carries what the server reads (`genshin-interface/save`), and a barrel import on that path fails `scripts/src/workspace/templates/serverComponentGraph.test.ts` first, with the chain, rather than surfacing as a wall of `Cannot find name` errors in components nobody edited.

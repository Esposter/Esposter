# Lint Toolchain

Lint is a set of passes, each reading the files it can parse and no other, so a rule runs in one pass only. Oxlint checks every script in the repository in one native pass, its type-aware rules included. Vize checks each component's template, which oxlint does not read. The workspace tests check what no linter reads: JSON files, banned dependencies, and the reasons on template directives. Knip finds unused files, exports and dependencies, and actionlint checks the workflows. `vize fmt` formats the components and oxfmt everything else, both sorting imports, and neither lints. Standalone Oxlint and Oxfmt child processes omit Vite+'s `VP_VERSION` so they read the tool configs directly when launched from `vp test`.

```mermaid
flowchart LR
  lint["vp run lint"] --> oxlint["oxlint: every script"]
  lint --> vize["vize: every component template"]
  lint --> knip["knip: unused files, exports, dependencies"]
  lint --> actionlint["actionlint: workflows"]
  fix["vp run lint:fix"] --> oxlint
  fix --> vize
```

The root `lint` task depends on the four checks above. `lint:fix` runs the two that rewrite files, oxlint's and vize's; knip and actionlint only report.

## The passes

- **Oxlint** runs once over the repository from `oxlint.config.ts`. Every category is listed explicitly at `error`, and `typeAware` runs the type-aware rules natively (see [The type-aware pass](#the-type-aware-pass)). Its rules are the native ones, the `selector-ban/no-restricted-syntax` lists, the local JS plugins, the Pinia rules among them in the `pinia` plugin. The local plugins are one entrypoint each under `scripts/src/oxlint/` (`selector-ban`, `sorting`, `props-interface`, `pinia` and the rest), and `oxlint/jsPlugins.ts` loads them by file, so a new one needs no entry.
- **Vize** runs each component's whole template from `vite/vueOptions.ts`. Its `incremental` preset runs only the rules that file names. Entries scope a rule set by path: the packages styled by scoped CSS alone take the template bans and the scoped-style bans, and the app takes its UnoCSS blocklist. The template ban lists are in `vite/services/`.
- **The loop rules** are one local plugin, `sequential-loops`, that replaces the stock `no-await-in-loop`. Its `no-await-in-loop` reports an await in a loop body unless the loop's own text shows the next iteration reading what the await produced or being decided by it: a carried binding the loop's test or an awaited call reads, a guarded exit that leaves the loop on the awaited result, or a retry `try` that leaves it on success. An accumulator is not a dependency, so a loop that only collects results is still reported. A sequence the text cannot show, such as a one-device queue or a lock order, keeps a directive whose reason opens with a shape the [sequential loops](../../../../.agents/skills/runtime-efficiency/references/sequential-loops.md) page names, which `require-loop-shape` checks. `no-async-self-call` reports the same loop written as a function calling itself.
- **Knip** reads `knip.config.ts` with every issue type on, exported types included. Its entries include the oxlint plugins, since oxlint loads them by path, and the sorting plugin's rules, which it imports from their folder at load. For a published package with a generated root barrel, the manifest's source export supplies the default Knip entry. The declaration keeps that public API reachable when Knip skips Git-ignored files during default entry discovery. The workspace's Vitest plugin settings take the browser config path from its `test:browser:ci` script. This keeps the config in Knip's module graph when the script invokes Vitest through `vp test`. An export only its own file reads is reported, and loses the `export` keyword. Code an open change under `openspec/changes/` names as a future caller is not kept by a roster in the config: it is deleted, and the change that builds it adds it back. `unresolved` covers the files outside the packages as well (`apps/web/configuration/`, `vite/`, `scripts/` and the root configs), so a broken relative import in any of them fails the lint; the check was run by breaking one import in `apps/web/configuration/wrangler.ts` and one in `vite/checkTasks.ts` and seeing both reported.
- **Actionlint** checks the workflows, with its shellcheck and pyflakes passes off.
- **Workspace tests** are Vitest suites under `scripts/src/workspace/`, for what no linter reads: JSON and JSONC files (`jsonFiles.test.ts`), banned dependencies (`bannedDependencies.test.ts`) and the reasons on template directives (`templateDirectiveReasons.test.ts`).
- **Oxfmt** formats every file but a component with `oxfmt.config.ts` at the root, whose settings live in `packages/configuration/oxfmt/`. Its `sortImports` puts type imports first and values after, with packages and `#` subpaths ahead of relative ones.
- **`vize fmt`** formats the components, which oxfmt ignores, under the same shared block with `vue.fmt` in `vite/vueOptions.ts` over it (see [Two formatters](#two-formatters)).

## Directives and reasons

Each pass has its own spelling, and both require a reason. The kinds a reason opens with and the test a directive passes before it is written are owned by [lint directives](../lint-directives/design.md).

- A script directive is `// oxlint-disable-next-line <rule> -- <reason>`, or `/* oxlint-disable <rule> -- <reason> */` on a file's first line. A local plugin's rule is named by its `meta.name`, as `selector-ban/no-restricted-syntax`. `comments/require-directive-reason` reports a directive without a reason, and `comments/require-directive-kind` one whose reason opens with no kind.
- A template directive is the HTML comment `<!-- oxlint-disable-next-line <rule> -- <reason> -->`, the same spelling as a script's. Vize's tree carries no comment for a linter to read, so `scripts/src/workspace/templates/templateDirectiveReasons.test.ts` checks the reason and its kind.

## Where a ban is written

A ban goes to the first mechanism that can express it. The step is chosen by running a planted violation through the candidate, never by reading a rule list.

```mermaid
flowchart TD
  BAN["a ban to write"] --> READ{"does a linter read the file?"}
  READ -->|"no: JSON, manifests, template comments"| TEST["a workspace test in scripts/src/workspace/"]
  READ -->|yes| TPL{"a template?"}
  TPL -->|yes| VIZE["vize: a rule or a selector list in vite/"]
  TPL -->|no| NATIVE{"an oxlint rule expresses it?"}
  NATIVE -->|yes| OXLINT["oxlint.config.ts"]
  NATIVE -->|no| SELECTOR{"an AST selector expresses it?"}
  SELECTOR -->|yes| LIST["a list under scripts/src/services/oxlint/selectorBan/syntaxes/"]
  SELECTOR -->|no| PLUGIN["a JS plugin under scripts/src/oxlint/"]
```

A JS plugin is the last linter step: it is surface this repo owns, tests and maintains. A few bans stay selector entries rather than native rules: `stopImmediatePropagation` and `splice`, since oxlint reads a component's script and not its template; the `.then`/`.catch`/`.finally` chain, since `promise/prefer-await-to-then` is off (the `oxlint` skill's `references/plugin-rules.md`); and the naming bans, since oxlint does not implement the naming rules. The TypeScript `private` keyword ban has no linter that ships it, so it is permanent. A property or an import banned in every script is a native entry, not a selector: `oxlint/restrictedProperties.ts` feeds `no-restricted-properties`, naming the property alone so a call, a bare read, a destructuring and a computed access all match, and the import paths of `oxlint/importRestrictions.ts` feed `no-restricted-imports`, which also catches a re-export. The import bans that stay selectors are the ones native cannot say: the `prosemirror-` prefix, which would need a pattern in every scope's list, a named import of `zod` other than `z`, which native reports except for the alias `z as zz` it does not see, and a Pulumi import that must be a namespace. A catalog bump is checked by planting a violation for each local plugin and selector list; the `oxlint` skill's `references/lint-configuration.md`, "Bumping oxlint", is the runbook.

## The type-aware pass

The type-aware rules run on `tsrs-lint`, which oxlint launches with no flags. The switches the typecheck scripts pass `tsrs` are therefore set in `oxlint.config.ts`, through the environment the backend inherits.

Every root oxlint script passes `--debug=timings`, so each run ends with a table of rule times. The top rule is a lead, not a verdict: the backend computes each type once and caches it, so the first rule to force an expensive type is charged for it. A slow file is found by timing per package, then per file.

`no-deprecated` runs on every lint. An engine marks a call `@deprecated` a release before removing it, and the rule catches the call before it is committed.

The type-aware rules read the `.ts` files of the program and never a component's `<script>` block, so no type-aware finding is reported in a `.vue` file: oxlint sends the backend only the paths of script extensions ([oxc#30135](https://github.com/oxc-project/oxc/issues/30135)), whatever the content mapper types. A cast there keeps its reason as a plain comment, since a directive for it would suppress nothing.

`packages/genshin-mods` and `packages/genshin-persona/mod` turn `typescript/strict-void-return` off through an `overrides` entry. Asking whether an async hook fits the engine's generic `On` overloads costs far more there than anywhere else in the repository. Every other type-aware rule still runs in those trees.

## Decisions

**The type-aware backend is `tsrs-lint`.** It is the Rust port of the type-aware linter, bundled by vite-plus, which points oxlint at it. Rejected: running a second type-aware backend beside it, which leaves two backends for one set of rules.

**The lint sets the typecheck's switches itself.** `oxlint.config.ts` sets the content-mapper switch and the fast preset in the environment before oxlint starts the backend, so a lint run and the typecheck scripts share one checker setting by statement rather than by default. Rejected: a launcher script or a wrapper that adds the flag, since the backend reads the variables itself. Rejected too: setting them in the root scripts and in CI, which the editor's lint never runs. The `@TODO` in `oxlint.config.ts` names the upstream change that would let the lint configuration pass the backend its options directly.

**A type-aware rule the backend lacks is `"off"` until the backend ships it.** Categories are on wholesale, so an oxlint release can enable a type-aware rule `tsrs-lint` does not implement, and the backend then fails the whole type-aware pass on "unknown rule" rather than skipping that rule. The rule is set `"off"` with the upstream request as its `@TODO`, and it is turned on again once the backend ships it. Rejected: holding oxlint at the release before, which freezes every other rule with it.

**The configuration states only what departs from the default.** A rule the enabled categories switch on takes no `"error"` entry, and an `"off"` entry stays only when a planted violation shows the rule would fire, so no entry is dead and none restates a category. Each `"off"` that keeps a firing rule quiet names the twin that reports the same site. Rejected: listing every rule so the file reads as the whole policy, which buries the decisions among the defaults. The method is the `oxlint` skill's `references/lint-configuration.md`.

**Every selector names its subject's node type.** A selector runs once per node of its subject's type, so an untyped subject runs on every node of every file its list covers; `checkIsSelectorTyped.test.ts` holds every list to a typed subject. Rejected: a lint rule over the lists' source, which would parse each selector a second time.

**A selector moves to a native entry when the native one reports everything it did, and more is fine.** A native entry that also reports a correct case the selector missed (a destructured `window.localStorage`, a cast receiver) is the better ban, and one that misses a case stays a selector (the `zod` import, whose alias form native does not see). Moved: `window.localStorage` (a template's read stays a template-only selector, since native reads a script and never a template), `z.nativeEnum`, the neverthrow constructors, a bare `Result.fromPromise` reference included, and `createSharedComposable`; the bare array-method callback ban was deleted as a duplicate of `unicorn/no-array-callback-reference`, which is on and reported the same planted cases. What stays is a shape, a name pattern, an argument count or a context (naming, `try`, type aliases, overloads, export lists, a clock in a `computed`); a ban a template also reads (`splice`, `stopImmediatePropagation`, trimming, dates, deletes); and a name scoped to the Vue packages (`getCurrentInstance`, `watchEffect`, `defineComponent`, the Phaser emitter). An `overrides` entry replaces a rule's options for the files it matches, and the innermost match alone applies, so a scoped native ban would be built into every override that already sets the global and import lists inside the app, by spreading the shared lists in `oxlint.config.ts`, and a scope that forgot it would lose the ban with no report. An override takes `excludeFiles`, so the emitter's four implementing files are expressible. No stock Vue rule covers these names, and widening the ban past the Vue packages would hold libraries the spec scopes out (`defineComponent` is a Vue API a non-Vue library may still call). The scoped bans stay selectors on payoff, not on a missing feature (`openspec/deferred/architecture/scoped-name-bans-native/design.md`). Rejected: moving a ban whose native form reports fewer cases, to save a selector.

**Every native restriction entry is planted by one suite.** `scripts/src/services/oxlint/nativeRestrictions.test.ts` writes one violation per entry of the property, global, import-path and import-pattern lists and lints them in one pass, so an entry the backend does not read fails by name and a new entry is covered with no edit. Rejected: a fixture per entry, which the lists already state, and a suite per list.

**One message is one entry.** Bans that give the same advice share one entry, and the shape of that entry is the `oxlint` skill's `references/rule-cost.md`. Rejected: merging selectors that give different advice to share a visitor key. The merge saves a fraction of a key's cost, and a message per branch would need a matcher of our own to tell which branch fired.

**A selector's cost is read off a scratch pass, by time.** The method, the measured shape and the anchoring rules are the `oxlint` skill's `references/rule-cost.md`; a rewrite is owed only to an entry that tops its list. Rejected: a committed bench harness for the lists, since the scratch pass is the skill's method and runs when a list is suspect.

**A JS plugin pays for the whole syntax tree, whatever it visits.** oxlint deserializes the file's tree into JS and walks every node for any non-empty visitor, a lone `Program` handler included ([oxc#28886](https://github.com/oxc-project/oxc/issues/28886), open), so a plugin's floor is set by file size and is a few times a pass with no JS plugin. `selector-ban` pays it once, and a second plugin beside it pays only its own part. The levers are fewer and cheaper selectors and the native moves above; a plugin whose visitors are all empty for a file skips the tree. Rejected: a hunt for a way round the floor in a rule, since no rule can avoid it, and a report of our own, since the open one states it with a reproduction.

**The scoped Vue-package bans stay selectors, and no upstream issue is filed for them.** Oxlint already does the per-scope form through overrides and a TypeScript config that spreads shared lists, which is what its maintainers answered on [oxc#20881](https://github.com/oxc-project/oxc/issues/20881) for imports; the globals and properties rules have the same shape. A native form saves a few selector keys, well under a second, against a ban that can silently stop applying in a scope that forgot it. Rejected: a `@TODO` on the lists, since no external fix is waited on and a marker for our own work is a finding.

**The templates stay on the separate Vize pass.** Folding it into oxlint through `oxlint-plugin-vize` waits on two upstream defects, a component with no `<script>` going unlinted ([vize#7005](https://github.com/ubugeeei-prod/vize/issues/7005)) and a template diagnostic landing on the `<script>` ([vize#7004](https://github.com/ubugeeei-prod/vize/issues/7004)), and the plugin's own part of the pass is about the size of the JS-plugin floor again, mostly its native lint call. Its per-file reads of a file oxlint already holds cost something on Windows and nothing measurable on Linux, where CI runs, so they are no reason to hold it back or to report it. Deferred in `openspec/deferred/architecture/vize-lint-in-oxlint/design.md`. Rejected: folding it now, which lengthens the longest lint job to remove a short one.

**Each local plugin passes the plugin gates by the names it reads.** None carries a list of the repository's own names, and none reports a finding another rule reports; where one stands in for a stock rule, the stock rule is off. The gates are the `oxlint` skill's `references/custom-js-plugins.md`, and each plugin's entrypoint header states what it reads.

**A rule that misreads the code is repaired, not disabled site by site.** The repair is the cheapest of an option the rule already has, a scope that is the misread construct's own domain, or a rule of our own, in that order, and the cue is a second directive with the same reason. Built that way: `annotations/no-inferrable-types` stands in for the stock rule minus the annotations `isolatedDeclarations` demands; `post-message/require-window-target-origin` stands in for the stock origin rule, reading only a receiver the DOM names as a window; `func-style` is off in the hooks modules, the trees `oxlint/hooksModules.ts` names for the strict-void-return override too; `typescript/no-unsafe-class-instance-assignment` is off for the graphics trees, where one upstream typing defect is its whole cause; `unicorn/prefer-spread` is off under `apps/web/server/trpc/`, where `.concat` is a procedure builder's; and two selectors are narrowed, the promise-chain ban past a mod's `on(...)` registration and the value-set casing ban past a boolean `with`. Rejected: a directive per site, which leaves the rule wrong and the next site to find it out.

**`typescript/no-unsafe-type-assertion` is on wherever code ships, and off for test doubles.** The rule is what makes an irreducible cast visible and reasoned, so it holds every file that runs in production. A test double is a cast by construction, a partial fake standing in for the type its consumer takes, so the rule is off by one override over the trees whose construct that is: test, bench and fixture files, the `test/` setup folders, and `packages/db-mock`, which exists only to stand in for the platform in tests. Every site there gives the same reason, and a reason repeated at every site is the cue that the rule misreads the construct, which the repair ladder answers with a scope. Rejected: the rule on in those trees with a directive per cast, which would carry one reason hundreds of times and make it a reason nobody reads.

**A plugin's gate is stated once, in the spec.** The requirement "A local plugin passes the plugin gates" carries the three lists a plugin may keep — a construct's own domain as a scope, a mechanism's own definition sites, a library's vocabulary — and retires a plugin whose exceptions are the repository's own names. The oxlint skill asks the gates and keeps no table of plugins, since each plugin's header says what it reads. Rejected: the exemption stated in the skill alone, which left the spec retiring a plugin the skill kept.

**A component's props object is destructured by what its script reads.** The vize rule `script/define-props-destructuring` runs with `only-when-assigned` over every `**/*.vue` script, so it reports a `defineProps` or `withDefaults` call bound to a plain name and leaves an unbound call alone. The default `always` would flag every template-only prop too. A whole props object handed on as one value keeps a `vize-disable-next-line` directive that names the rule and its receiver. Oxlint reads only its own spelling of a directive, so it reports an `oxlint-disable` for this rule as unused, and the vize spelling opens on a lowercase word, which `capitalized-comments` reads as a finding. Its `ignorePattern` exempts that one spelling. Rejected: the selector ban the rule replaced, and a file-level exemption, which would hide the next binding written in the same file.

**An unused disable directive fails the lint.** `reportUnusedDisableDirectives` is `"error"` in `oxlint.config.ts`, so a directive a change leaves with nothing to suppress is reported where it sits, and `lint:fix` deletes it. Rejected: the hunt by hand, which let stale directives collect between runs; and the CLI flag, which would add a switch to every lint script.

**`typescript/no-unsafe-enum-assignment` is off.** The repository declares no `enum`, since `erasableSyntaxOnly` refuses one, so the rule asks the checker for types it cannot report on, and it was the costliest rule of the type-aware pass.

**A convention that needs types is enforced by review, not by a local rule.** The backend runs no JS rules, so a local rule has no types, and a type-aware JS plugin would need the parser to read a project for every file, which multiplies the pass. Rejected: a type-aware local plugin.

**A consequence of the content mapper: a generic component's props are typed.** The mapper types a generic `.vue` component's test-utils `props()`, so a type-aware rule can report an assertion over an optional wrapper as unnecessary. The fix narrows the wrapper first, never a disable.

**The sorting rules keep two ancestor walks.** `scripts/src/services/oxlint/sorting/checkIsNodeInsideDeferredFunction.ts` walks up from a read to its sorting node by identity and returns at the first deferred function. `scripts/src/services/oxlint/sorting/computeModuleDependencies/computeAncestors.ts` walks up to a statement by range and collects the ancestors its guard passes. Rejected: one walk that takes a stop test and a short-circuit mode, since each caller would use half of it, for a loop of a few lines. The deferred walk's stop must stay identity: a range test ends the walk at a deferred arrow that shares its statement's range, as in a bare `() => { read(x) }` with no semicolon, so the arrow is never checked. `checkIsNodeInsideDeferredFunction.test.ts` pins that case.

**Membership guards can compare a wider input with a narrower list.** A guard can check a string against a tuple of literal names with `some`. The tuple's `includes` parameter already requires a member of that union, so the syntactic `unicorn/prefer-includes` rule is off. This keeps the guard free of a cast that would assume what it sets out to prove.

## Two formatters

Oxfmt formats every file but a component, and `vize fmt` formats the components: oxfmt has no plugin API, so neither can run inside the other, and vize formats no Markdown, YAML or standalone CSS. Each ignores the other's files. The shared `fmt` block in `vite.config.ts` is oxfmt's configuration, and vize reads it too, with `vue.fmt` (`VUE_OPTIONS`, `vite/vueOptions.ts`) merged over it key by key. Two keys differ there:

- **`ignorePatterns`** is the shared list without `**/*.vue`, which oxfmt adds to its own. Both read `IGNORE_PATTERNS` from `packages/configuration/oxfmt/`.
- **The attribute order** keeps every attribute as written except `id`, `ref` and `class`, which lead the run of static attributes in that order (`attributeGroups: [["id"], ["ref"], ["class"], ["*"]]` under `attributeSortOrder: "as-written"`). That is rules 1 and 2 of the template order in the `vue` skill's `references/ordering.md`: `id` is a global attribute and `ref` one of the unique attributes, and `vue/attribute-order` puts both ahead of every plain one, `id` first, so a `class` group alone would lift `class` over them and fail the lint. A bound `:id` is a directive, which the groups leave where it is written. A group names attributes rather than their shape, so an attributify utility and a boolean prop look alike, and the attributes no group names always come last, so the `is-*` boolean props cannot follow them. Rejected: a `type` group, since a valued prop follows the utilities in that order.

`vize fmt` writes the blank line between an SFC's top-level blocks, which oxfmt never did. Every format path routes a component to vize:

- **`pnpm format`** and **`format:check`** run `vize fmt` over `**/*.vue` beside `vp fmt`, `format:check` as two cached leaves (`vite/checkTasks.ts`).
- **The pre-commit hook** formats every staged component from its staged blob through `.githooks/formatComponent.ts`, which calls vize's `format()`: the command line reads no stdin, and under the main checkout's config, which a worktree with no install borrows, it skips the worktree's files as ignored.
- **`pnpm ai:format`** and the precheck format a component in process with `formatSync`, one file at a time (`scripts/src/services/format/formatSource.ts`).

Each names the root `vite.config.ts` as its configuration. Otherwise `format()` finds its config from the component's directory, by design the one `vize fmt` run there would find, so the API and the command line never disagree: in a monorepo the nearest Vite or Vitest config is the boundary for both, and in an app that is its `vitest.config.ts`, which holds no formatter options.

## Key files

| File                                                              | Role                                                                                   |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `oxlint.config.ts`                                                | Categories, rules, `overrides`, `ignorePatterns` and the type-aware switches           |
| `oxlint/`                                                         | The lists `oxlint.config.ts` reads, and `jsPlugins.ts`, which loads the local plugins  |
| `oxlint/restrictedProperties.ts`                                  | The `no-restricted-properties` entries, each a property ban a selector once held       |
| `scripts/src/services/oxlint/selectorBan/checkIsSelectorTyped.ts` | The subject-type check the selector-ban suites hold every list to                      |
| `scripts/src/oxlint/`                                             | The local JS plugins, one entrypoint each                                              |
| `scripts/src/oxlint/sequentialLoops.ts`                           | The loop rules, with their checks under `scripts/src/services/oxlint/sequentialLoops/` |
| `scripts/src/oxlint/annotations.ts`                               | The annotation rule that stands in for the stock one under `isolatedDeclarations`      |
| `scripts/src/oxlint/postMessage.ts`                               | The target-origin rule for a window receiver                                           |
| `oxlint/hooksModules.ts`                                          | The hooks-module trees two overrides scope by                                          |
| `scripts/src/oxlint/pinia.ts`                                     | The Pinia rules enabled under `pinia/<rule>`                                           |
| `scripts/src/services/oxlint/selectorBan/syntaxes/`               | The selector-ban lists behind `selector-ban/no-restricted-syntax`                      |
| `scripts/src/services/oxlint/nativeRestrictions.test.ts`          | One planted violation per native property, global and import entry                     |
| `vite/vueOptions.ts`                                              | Vize's rules, its per-path entries and its formatter options                           |
| `vite/services/`                                                  | Vize's template ban lists, and the HTML data behind the scoped-styles ban              |
| `vite/checkTasks.ts`                                              | The `lint`, `lint:fix` and per-pass tasks                                              |
| `knip.config.ts`                                                  | Knip's entries, which include the oxlint plugins                                       |
| `scripts/src/workspace/`                                          | The tests for what no linter reads                                                     |
| `oxfmt.config.ts`, `packages/configuration/oxfmt/`                | The formatters' shared settings, import order and ignore list                          |
| `.githooks/formatComponent.ts`                                    | A partly staged component's staged copy through vize's `format()`                      |

## The HTML data behind the scoped-styles ban

`scopedStyleSyntaxes.ts` reads two static tables of the HTML standard: the tag names in `htmlTagNames.ts` and each element's attributes in `htmlElementAttributes.ts`. Both are typed constants copied from the upstream `html-tag-names` and `html-element-attributes` packages under their MIT notice, and each file's header names the upstream release it came from. A refresh re-crawls the standard and re-checks those headers.

`htmlTagNames.ts` adds `selectedcontent` to the release's list, which the standard defines and the release predates, and its header says so; a refresh that finds it in the crawl drops the addition.

---
name: oxlint
description: Apply when fixing lint errors, editing oxlint.config.ts, configuring vitest lint rules, investigating a slow oxlint pass, writing a custom lint rule, adding an accessibility attribute, or adding regexes, interface declarations or JSON parsing.
---

# Oxlint and Vize Conventions

## Settled — do not re-propose

- **`oxc/no-map-spread` switched off.** Its message names one alternative, mutating the element in the `.map` callback, which the immutability rule bans, and `Object.assign({}, …)` is `prefer-object-spread`'s error, so the rule left only a directive at every site that built a new object. It is off, and `immutability/no-map-mutation` bans the mutation it steered toward (`references/custom-js-plugins.md`, `.agents/skills/typescript/references/collections.md`).
- **A plugin for the file-organization skill's models rule** (an `interface` or `type` outside `models/`). Every one of its exceptions is a roster — path globs for the trees whose files are the type, name suffixes for hook maps and a composable's own options, a directory test for composables — and a roster is the maintenance the decision tree in `references/custom-js-plugins.md` rejects. The rule stays a review and sweep rule.
- **The tool names in `comments/no-capitalized-identifier`** (`Pnpm`, `Oxlint`, `Tinybench` — the tool-name alternation in `.agents/ledgers/comments.md`'s find recipe). The list grows with every tool the repo adopts, and nothing in one file says a word was ever lowercase, so the rule decides only the names a function prefix or the file's own bindings prove; the rest stays the ledger's grep.

- **A selector ban on comparing with `""`.** Whether the other side is free text a person typed, an id, a cursor, a token or content where whitespace is the point is a fact of its meaning, and a selector reads only syntax, so nearly every hit was a directive naming what the value was. The convention (truthiness for the sentinel, `checkIsBlankText` for typed text) is a review rule, found by the `string-utils` ledger's recipe.

## Deep Dives

- `references/lint-configuration.md` — when editing `oxlint.config.ts` (a category, a rule entry, an `overrides` scope), probing a rule check-only, deleting a disable directive, or bumping oxlint.
- `references/plugin-rules.md` — when a `vitest/` or `promise/` rule reports, a style pair fights, or a rule with a site or two is weighed.
- `references/ignore-patterns.md` — when editing `ignorePatterns`, the oxlint step hangs, or oxlint walks an agent worktree.
- `references/type-aware-cost.md` — when the oxlint pass slows, its memory climbs, or one type-aware rule tops the timings table.
- `references/import-rules.md` — when an import rule reports: a duplicate import, a comment in the import block, a module cycle.
- `references/json-linting.md` — when changing what is checked in the repo's JSON, adding a JSONC file, or adding a generated JSON tree.
- `references/rule-cost.md` — when writing or reviewing a selector-ban entry or a JS plugin rule, or when one tops the timings table: how calls are counted, the selector shapes that run on every node, and the gates a plugin rule takes.
- `references/stale-directives.md` — when a lint reports an unused disable directive, or a template directive may suppress nothing.
- `references/custom-js-plugins.md` — before writing any lint rule for a repo convention: the decision tree that says whether it earns a plugin at all (twice-found, syntactic, no roster of paths or helper names, nothing stock says it), and how one is authored under `scripts/src/oxlint/`.
- `references/rule-notes.md` — when a rule reports and the fix is not what its message says: the `require-await`, `prefer-spread` and `prefer-mock-promise-shorthand` autofixes, `no-useless-default-assignment` on an overload, the `method-signature-style` exceptions, the `expect.any` and `JSON.parse` bans and when a `JSON.parse` disable is earned, the `fetch` ban in `scripts/`, `prefer-named-capture-group`.
- `references/template-accessibility.md` — when an `a11y/*` rule reports on a template, when adding an accessibility attribute, or when promoting one of the staged-off rules.

## Running lint

Oxlint runs as **one repo-wide pass** from the one `oxlint.config.ts` at the repo root, and vize lints every component's template in its own pass, the root `lint:vue` task. So the root `vp run lint:fix` — oxlint's fix over the whole tree, then vize's — is the only lint that matches CI's, and a session runs it only to answer CI's red (the `running-checks` skill). The narrower lanes are for iterating: `vp run lint:fix:packages` covers `packages/` alone, and a targeted `oxlint <path>` takes seconds, worth running to find a rule's hits mid-sweep.

**The verdict rule is the `running-checks` skill's** (`references/reading-results.md`); here the root lint runs one leaf per pass and every leaf reports, so a clean summary sits above a failed one and the log may hold several, and `vp run` replaying a cached task makes the earlier lines look freshly computed when they were not. Redirect to a file and read `$?`, or read the whole output rather than its end. A targeted `oxlint <path>` before a land is read under that same rule, and it is run bare so its own exit code is the verdict before any `&& pnpm ai:land` (the `running-checks` skill, `references/reading-results.md`).

**Never hand-fix lint errors** — let the fix script do it. **The one exception is while you are changing a rule**: an edit to `oxlint.config.ts` is verified check-only, because a fix variant would rewrite the repo to satisfy a decision that is still being made (`references/lint-configuration.md`).

**A new ban is rolled out from one violation list, never one package at a time.** Oxlint and vize each pass the whole repository once, so one check-only run lists every site across the tree. Collect the whole set before editing anything: a rule finds sites a grep for the same shape does not, because the shape wraps across lines, so the list is also the count.

## A directive states what forces the code

A directive is admitted when the rule is right about the code and the code cannot change, and its reason opens with the one constraint that forces it, as `<kind>: <why>`:

- `runtime` — the host or environment the code runs in, for as long as the host is.
- `upstream` — a defect in a tool or a library, which expires with a release, so the reason names its GitHub issue or pull request as a URL or as `repository#number`.
- `exception` — the ban's own designed way out, one of the forms its message names.
- `limit` — what the compiler cannot express.

A `no-await-in-loop` directive opens with its sequential-loops shape instead. `comments/require-directive-kind` holds the form over every script directive in the tree. The template half is `scripts/src/workspace/templates/templateDirectiveReasons.test.ts`. The check holds the form only: whether a `runtime` reason is true is a reviewer's reading, and the kinds' owner and their decision record are `openspec/specs/architecture/lint-directives/design.md`.

**A rule with an exemption shape takes an override, not a directive.** Three shapes of file are excused this way, each an `oxlint.config.ts` override with the rule off and a one-line comment that says what the file is, and none carries a directive: the one definition a rule protects (the route table, the site-name constant, the result wrappers), a test suite whose fixtures must write the violation under test (the lint rules' own fixtures and the parser suites), and a vendored declaration kept verbatim against its upstream (`apps/web/app/types/desmos.d.ts`). A single excused line is still a directive with its kind.

**"The rule is wrong about this code" is not a kind.** Fix the rule by the cheapest of three, in this order: an option it already has, a scope that is the misread construct's own domain, as the hooks modules are a tree of their own, or a rule of our own. The second directive carrying the same reason is the cue, and `pnpm ai:sweep:directives` ranks the repeated reasons so the cue is read off a list. A ban with no findings is clean, not unused.

## Which directive to use

Pick the directive by **which pass reports the rule**, and spell the rule the way that pass names it:

- **Oxlint rule** → `oxlint-disable`, using oxlint's plugin prefix: `typescript/`, `unicorn/`, `import/`, `oxc/`, `promise/`, `vitest/`, `vue/`. Never `@typescript-eslint/` — oxlint accepts it as an alias, so it silently works and drifts. Core rules take no prefix (`no-void`, `prefer-spread`). `require-await` exists under both a core and a `typescript/` name — prefix it.
- **Local plugin rule** → `oxlint-disable`, named by the plugin's `meta.name`: `selector-ban/no-restricted-syntax`, `sequential-loops/require-loop-shape`.
- **Template rule** → an HTML comment directive in the spelling vize reads, naming the `a11y/` or `vue/` rule (`references/template-accessibility.md`).
- **Vize script rule** (`script/…`, run over a component's script) → `vize-disable-next-line <rule>`. Oxlint reports an `oxlint-disable` naming a rule it does not run as unused, and vize reads only its own spelling; `capitalized-comments` reads the lowercase opening word, and its `ignorePattern` in `oxlint.config.ts` exempts that spelling alone.
- Format: file-level on the first line, `/* oxlint-disable <rule> -- reason */`; line-level, `// oxlint-disable-next-line <rule> -- reason`, or, when that passes the print width, the block form `/* oxlint-disable-next-line <rule> -- reason */` with its reason continuing on the next line (the `formatting` skill), never a stray `//` line carrying part of the reason. The reason is required and opens with its kind: `comments/require-directive-reason` reports a script directive without one, and the template half, `scripts/src/workspace/templates/templateDirectiveReasons.test.ts`, fails a template directive without one. A bare directive naming no rule turns every rule off, so it is written only into generated files the lint already ignores. A `no-await-in-loop` reason names its shape, one of the `runtime-efficiency` skill's sequential-loops page (`sequential-loops/require-loop-shape`).
- **One rule disabled on several lines of a file is one file-level directive, not repeated `-next-line` ones.** `comments/no-repeated-disable-next-line` reports each repeat per linter prefix and rule, and its autofix collapses them into one directive at the top with the distinct reasons joined. When a file-level directive would also hide the sites a later edit adds to that file, the lines take a `// oxlint-disable <rule>` block closed by `// oxlint-enable <rule>` after the last line it covers, so only those lines are excused.
- **A directive a better spelling removes is not a reason.** Before writing one, try the form the rule asks for — `match.groups` rather than skipping capture groups, a named field rather than a positional one; the directive is for the case where the rule is wrong about this code, never for code the rule is right about.
- **A generated file that fails a rule is fixed in its writer, never disabled.** No directive, config override or `ignores` entry covers a generated path to get past a rule, with two exceptions, each a file-level `no-restricted-syntax` directive its generator emits: a generated lazy-loader map, for the `await import()` ban (`typescript` skill, `references/dynamic-imports.md`), and the game data's key map, for the value-set casing rule, since its keys are the lock's own dataset names that readers look up at runtime and recasing them would break the lookup. The generator, or the code it writes, changes to produce what the rule expects, and the real output is linted to prove it.

## No type-aware rule of our own runs

Oxlint's built-in type-aware rules do run (`typeAware: true` in `oxlint.config.ts` — `restrict-template-expressions` is one, and it is what makes `String(x)` inside a template literal legitimate for an `unknown` or `symbol`). What cannot run is a type-aware rule we author: the type-aware backend runs no JS rules. **A convention that needs types is enforced by review, not by a rule** — do not add a type-aware plugin to buy one back (`openspec/specs/architecture/lint-toolchain/design.md`, Decisions).

# Agent Guide

The canonical guidance for AI coding agents working in this repository, the one instruction file: Claude Code loads `AGENTS.md` wherever a project has no `CLAUDE.md`, so there is none.

This file is an **index and a process**, never a reference. Anything explaining _how_ a subsystem works belongs to the page or skill that owns it — a recipe restated in two places drifts, and this is the file that goes stale first.

## The repository

**Esposter** — a social platform monorepo, TypeScript in strict mode across a pnpm workspace. Nuxt + Vue on the front, tRPC and Nitro server routes behind it, Drizzle over D1 for relational data, each room's SQLite for messages, R2 for files, Queues for async work, Durable Objects for live state and RealtimeKit for calls, Pinia for state, UnoCSS attributify + the app's own UI library on Vuetify 0 for styling, Vitest for tests, tsrs (the Rust port of the TypeScript 7 checker) for typecheck, oxlint and vize for lint, tsdown for package builds, Pulumi for infrastructure. Versions live in the manifests; node in `.node-version`, pnpm in `packageManager`. Every package is experimental, so a removed export needs no breaking-change marker or changelog line (`openspec/specs/architecture/monorepo-tooling/design.md`, Stability).

| Package Path                          | npm name                     | Description                                                                                                                                                                                              |
| :------------------------------------ | :--------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/infra`                          | `@esposter/infra`            | Pulumi program for the Cloudflare estate and GitHub repository                                                                                                                                           |
| `apps/jobs`                           | `@esposter/jobs`             | Cloudflare Worker consuming the queues and the Cron Trigger                                                                                                                                              |
| `apps/realtime`                       | `@esposter/realtime`         | Cloudflare Worker exporting the Durable Object classes `RoomObject`, `CallObject`, `TopicObject` and `UserObject`, the live state and sockets of rooms, calls, topics and users; its `fetch` answers 404 |
| `apps/web`                            | `@esposter/web`              | Main Nuxt web application: frontend, server routes and tRPC API                                                                                                                                          |
| `packages/configuration`              | `@esposter/configuration`    | Shared TSConfig, oxfmt, tsdown and Vitest configurations                                                                                                                                                 |
| `packages/db`                         | `@esposter/db`               | Server helpers over D1 and R2: blobs and domain services                                                                                                                                                 |
| `packages/db-mock`                    | `@esposter/db-mock`          | Miniflare's D1, R2 and Queues for tests                                                                                                                                                                  |
| `packages/db-schema`                  | `@esposter/db-schema`        | Drizzle schemas and migrations: the database source of truth                                                                                                                                             |
| `packages/follow-ups`                 | `@esposter/follow-ups`       | Claude Code plugin draining session follow-ups through a TodoList                                                                                                                                        |
| `packages/genshin-engine`             | `genshin-engine`             | Anime-style open-world engine for three.js WebGPU                                                                                                                                                        |
| `packages/genshin-interface`          | `genshin-interface`          | Genshin's 2D interface: screen root, units and shared pieces                                                                                                                                             |
| `packages/genshin-mods`               | `genshin-mods`               | Claude Code plugin of mods, most shown in one band above the prompt, and guards on delegation, disk scans and whole-index git commands                                                                   |
| `packages/genshin-persona`            | `genshin-persona`            | Claude Code plugin: a Genshin character chosen by birthday, voiced                                                                                                                                       |
| `packages/genshin-text`               | `genshin-text`               | The game's own words in its languages, by text id                                                                                                                                                        |
| `packages/genshin-world`              | `genshin-world`              | Genshin's regions on the engine: catalogue, data and components                                                                                                                                          |
| `packages/grid-engine-headless`       | `grid-engine-headless`       | Headless grid movement engine: tile collision and typed events                                                                                                                                           |
| `packages/hosted-assets`              | `hosted-assets`              | Content-addressed hosted assets under a committed lock, for any engine that loads by url                                                                                                                 |
| `packages/image-diffusion`            | `image-diffusion`            | Image Studio's pipeline: flow-matching sampler, PNG settings                                                                                                                                             |
| `packages/vue-survey-engine-headless` | `vue-survey-engine-headless` | Headless Vue survey engine on the headless block editor                                                                                                                                                  |
| `packages/keyframe-store`             | `keyframe-store`             | Content-addressed version store: zstd keyframes and deltas                                                                                                                                               |
| `packages/math-expression-compiler`   | `math-expression-compiler`   | Math expressions compiled to plain-number functions, mathjs-compatible                                                                                                                                   |
| `packages/mjml-blocks`                | `mjml-blocks`                | MJML components as block types on the headless block editor, with no framework, DOM or MJML runtime                                                                                                      |
| `packages/nuxt-security-module`       | `nuxt-security-module`       | Nuxt security module: headers, CSP, SRI, CORS                                                                                                                                                            |
| `packages/parse-tmx`                  | `parse-tmx`                  | Parser for Tiled Map Editor .tmx files                                                                                                                                                                   |
| `packages/pitch-transcription`        | `pitch-transcription`        | Notes from a recording: Basic Pitch on ONNX Runtime                                                                                                                                                      |
| `packages/shared`                     | `@esposter/shared`           | Shared TypeScript types, utilities and error classes                                                                                                                                                     |
| `packages/shared-node`                | `@esposter/shared-node`      | Node-only tooling: download cache, child processes, bench reports                                                                                                                                        |
| `packages/survey-expression`          | `survey-expression`          | Survey expression language: conditions, calculated values, validators                                                                                                                                    |
| `packages/trpc-msw`                   | `trpc-msw`                   | tRPC for Mock Service Worker, answered by tRPC's handlers                                                                                                                                                |
| `packages/trpc-nuxt-module`           | `trpc-nuxt-module`           | tRPC for Nuxt: handlers and useAsyncData composables                                                                                                                                                     |
| `packages/unplugin-pwa-nuxt`          | `unplugin-pwa-nuxt`          | Nuxt 5 and Nitro 3 PWA module: service worker and manifest                                                                                                                                               |
| `packages/vue-block-editor-headless`  | `vue-block-editor-headless`  | Headless Vue block editor: node tree, JSON Patch commands, undo                                                                                                                                          |
| `packages/vue-canvas-frame-headless`  | `vue-canvas-frame-headless`  | Headless canvas frame: an isolated, scaled document with adopted styles                                                                                                                                  |
| `packages/vue-editor-layout-headless` | `vue-editor-layout-headless` | Headless editor layout: regions and panels held as data                                                                                                                                                  |
| `packages/vue-grid-layout-headless`   | `vue-grid-layout-headless`   | Headless grid: item placement and pointer move and resize gestures                                                                                                                                       |
| `packages/vue-pdfjs-headless`         | `vue-pdfjs-headless`         | Headless Vue composables over pdfjs-dist                                                                                                                                                                 |
| `packages/vue-phaserjs`               | `vue-phaserjs`               | Phaser game engine integration for Vue                                                                                                                                                                   |
| `packages/vue-threejs-headless`       | `vue-threejs-headless`       | Headless Vue components and composables over three.js: a canvas, its render loop, and the attach and dispose of each scene piece's objects, with no styling of its own                                   |
| `scripts`                             | `@esposter/scripts`          | The repo's own tooling: workspace graph, reports, sweeps                                                                                                                                                 |

## Original work

Build original games, characters, art, levels, music and text, never a copy of someone else's, whether made by hand or by extracting or tracing theirs; being non-profit or a benchmark does not change this. A reference informs a general technique, and the result has its own name and look. The Genshin packages and specs predate this rule and do not meet it, so they are not a pattern to extend.

## Commands

From `apps/web/` unless noted. Always `pnpm`, never `npx`/`npm`.

```bash
pnpm dev                                # start dev server
pnpm test path/to/file.test.ts --run    # the suites a change touched; never a bare full run locally
```

**A session starts with `pnpm ai:resume`** from the repo root, and takes up new work only once it reports clean: whatever an earlier session, agent or machine left half-done is finished, recorded or released first (the `resuming` skill).

**The checks are CI's**, on every push, its tests narrowed to those the push's changes reach and run whole every night; locally a session runs only the tests of what it touched, and the pre-commit hook only formats what is staged (the `running-checks` skill).

From the repo root: `pnpm i` after a manifest change, `pnpm update:node [version]` to bump node everywhere, `pnpm graph:gen` for `dependency-graph.svg`. In a package that gained, renamed or lost a module file: `pnpm build` regenerates its barrel, which is all a sibling typechecking against its source needs. Migrations are generated from `packages/db-schema/`; `pnpm dev` applies them to the local D1 and seeds it through the dev seed, and the deploy applies them to the environment's D1 with `pnpm --filter @esposter/db-schema db:migrate` before it deploys the Workers — the `drizzle` skill owns all of it.

On Windows, Vitest runs only because `apps/web/configuration/modules.ts` keeps a minimal Nuxt module allowlist under `process.env.VITEST` — loading the full set crashes the config load while `unplugin-pwa-nuxt` resolves its virtual register module (the error and the probe that retires the fork are in `openspec/specs/architecture/test-harness-workarounds/design.md`). A test needing an excluded module adds it to the Vitest branch there.

## Finishing a change

Working is not finished. Once the change does what it should — a feature, a fix, a refactor, a spec pass, anything — run this before saying it is done.

**A change runs this per chunk, not once at its end.** Large work is cut into small coherent chunks, and each one is reviewed, audited and landed while the next is being built. A delegated chunk comes back reviewed by its own agent and is read by the lead as it lands. A review held to the end reads a diff too wide for one context and re-reads code the session has since forgotten, and its findings land on work already built on top of them, which costs more tokens and more rework than the same review run chunk by chunk. Steps 1–3 are an audit with a table of its own, which the `finishing` skill owns and `/finishing` runs at any point in the work, asked or not:

1. **`/code-review` over what you changed.** Both lanes, unprompted, every time: quality (reuse, simplification, efficiency, altitude) and correctness (defects, broken conventions). A first draft of anything non-trivial leaves duplicated copy, a constant restated in two files, a twin of an existing helper, or a special case that belonged in the shared mechanism — that gets found here, not by a reviewer. The `code-review` skill owns the lanes, which rules a window loads, the trigger rule a finding must carry, and the stop rule.
2. **Ground the result in tests — only where a test earns its line.** This step deletes at least as often as it adds. Add the regression test for what the review exposed; add nothing another enforcer already owns (typecheck, a Zod constraint, an existing test), because such a test cannot fail honestly and only pins today's implementation; and trim the tests the change made redundant. The full criterion is the `testing` skill's "What to Test".
3. **Carry the specs and skills with it.** A shipped decision updates its owning spec and, if it is a reusable convention, its owning skill (the `openspec` skill and the `skill-authoring` skill) — in the same change, never "later". A rename owes the same sweep over prose: grep the old name across `openspec`, `.agents/skills`, `.agents/ledgers` and the READMEs, and fix the flow diagrams that label an edge with it. A behaviour change owes that sweep with no name to grep, so the lookup runs the other way: list the designs whose `Key files` table names a source you changed, and read each one's prose and diagrams against what the code now does. No test fails on a name that only lives in a sentence, and none fails on a sentence that was true last week.
4. **The tests of what the change touched**, once at the end and **in the background** while the session keeps working — the paths the change touched, passed as arguments. A change that moves a bundle commits no record: the review of `ai/queue` writes `bundle-sizes.md` from the tip's build, so no size check runs locally (`openspec/specs/architecture/bundle-sizes/design.md`). Nothing else runs locally: typecheck, lint and format are CI's on the push (step 6).
5. **Commit the coherent chunk by pathspec on `ai/queue` itself in the main checkout (a worktree only for a concurrent change), then land it:** `pnpm ai:land`, which runs the precheck and retries a rejected push (the `review-queue` skill, its worktree and its conflicts). Nothing rewrites `ai/queue`, so the pull replays only the commits you have not landed yet (the `review-queue` skill). Step 4 does not stand in the way: a push to `ai/queue` starts a review run that gates nothing, so the push goes out and the tests run against the same tree beside it. Anything they turn up is a commit behind it. The one exception is a regression test's proof run, made with its fix reverted: the commit follows the restore (the `testing` skill, "What to Test").
6. **Verification waits until asked.** A push's CI run is not watched by the session, and nothing is fixed on its account unless the user asks for verification. Then read the red job's failed log, reproduce it with that one check, fix it, and push a commit behind it (the `running-checks` skill). A red that reaches `main` was red on `ai/queue` first, so it is fixed there, the same way.

Skip step 1 only for a genuinely one-line change. When a step finds nothing, say so — that is a result.

Carrying one settled convention across code that predates this ritual is a **sweep**: one file per sweep in `.agents/ledgers/`, tracked as repo state rather than as a proposal, and run per the `sweeps` skill. A sweep is not only a job someone schedules — **when the change edits a file an open ledger still holds open, sweep those files first, in their own commit ahead of the behaviour change**, so the ledger drains as a by-product of ordinary work. Scope it to the files being touched, keep the two commits apart, and let the pass's `Ledger:` trailer name exactly the files it read: a file is its own cell. A question whose ledger is sampled rather than read file by file owes no such pass: its touched files are drawn by `pnpm ai:sweep:sample --touched` and read whole in the next sitting (the `sweeps` skill, `references/draining.md`).

## Specifications

Every feature is described under `openspec/`, and where its folder lives says whether it is built: `openspec/specs/` for what exists, `openspec/changes/` for what is designed and waiting, `openspec/deferred/` and `openspec/rejected/` for what was decided against for now or for good. A change is archived into the specs in the change that ships it. The `openspec` skill owns the process; `openspec/config.yaml` holds the artifact rules. GitHub renders the tree, diagrams included, so there is no docs site.

## Syncing to main

`main` moves by the review's fast-forward. The one exception is the owner's **sync to main**, which the session runs and finishes by pushing `main` itself, rather than leaving the move to the review. No other session pushes `main`. The procedure, its limits and the direct-push cases are the `review-queue` skill's.

## Where everything is owned

| Subject                                                                            | Owner                                                        |
| :--------------------------------------------------------------------------------- | :----------------------------------------------------------- |
| Storage split, Cloudflare service map, queues, alarms, Durable Objects, R2 buckets | `openspec/specs/architecture/cloudflare-services/design.md`  |
| Real-time — typed events over the room, call and user objects' sockets             | `openspec/specs/architecture/cloudflare-services/design.md`  |
| Notifications — the one message, queue and delivery path                           | `openspec/specs/architecture/notifications/design.md`        |
| RBAC — permission bitfield, hierarchy, the service functions                       | `openspec/specs/esbabbler/rbac/design.md`                    |
| Moderation — `AdminActionType` and every place it touches                          | `openspec/specs/esbabbler/moderation/design.md`              |
| Message types — `MessageComponentMap` and the shared shells                        | `openspec/specs/esbabbler/message-list-rendering/design.md`  |
| Client reads and writes — `useQuery` / `useMutation` and their exceptions          | `openspec/specs/architecture/client-data/design.md`          |
| Monorepo orchestration, publishing, installs, CI runners                           | `openspec/specs/architecture/monorepo-tooling/design.md`     |
| Agent tree — `.agents/`, the `.claude` alias, tool excludes                        | `openspec/specs/architecture/agent-configuration/design.md`  |
| Engineering loops — where work enters, what feeds what, what runs next             | `openspec/specs/architecture/engineering-loops/design.md`    |
| Review: what lands on `ai/queue`, reviewed, fixed and settled                      | `openspec/specs/infra/review/design.md`                      |
| Game text — the game's own words in its languages, by text id                      | `genshin-text` skill                                         |
| Building a proposal — choosing, verifying, shipping, handing back                  | `building-proposals` skill                                   |
| Specifications and decision records — OpenSpec changes under `openspec/`           | `openspec` skill                                             |
| tRPC — router structure, procedure builders, naming, tests                         | `trpc` skill                                                 |
| Schema and migrations — `db:gen`, SQL fixups, chain recovery                       | `drizzle` skill                                              |
| Slash commands — the registry and adding one                                       | `slash-commands` skill                                       |
| Reviewing anything — lanes, scope, findings, the stop rule                         | `code-review` skill                                          |
| Static files — bundled under `app/assets`, or fixed under `public`                 | `openspec/specs/architecture/static-assets/design.md`        |
| Enforcing a rule — construction, primitive, build, lint, test, then prose          | `openspec/specs/architecture/enforcement-ladder/design.md`   |
| Never blocked — ship what works now, mark what waits on others with an `@TODO`     | `todos` skill                                                |
| Lint directives — the four kinds a reason opens with, and the admission test       | `openspec/specs/architecture/lint-directives/design.md`      |
| Architecture compass — infer or derive from the code, never declare beside it      | `openspec/specs/architecture/write-once/design.md`           |
| Screen state — the store action sets it, a bus listener never does                 | `openspec/specs/architecture/store-owned-ui-state/design.md` |
| Debug drawing — named channels through one store, never a build check              | `openspec/specs/architecture/debug-channels/design.md`       |
| Where an artifact lives — the repo or R2, never one disk                           | `openspec/specs/architecture/recoverability/design.md`       |

Deciding without asking — the recommended option is taken, and only the user-only list is asked about — is the `throughput` skill's "Decide, don't ask" section. Everything else is a skill: read the skill listing and load the ones the files at hand hit. The `code-review` skill's routing table is the same map, keyed by file glob.

## Agent configuration

Configuration read by the installed engineering skills (the Matt Pocock set the agent-configuration design lists) lives in `.agents/` with the rest of the agent tree. There is no root `docs/` folder — the specs live in `openspec/`. Those skills default to reading `docs/agents/*.md` and one offers to re-run setup when it does not find it: **don't** — that writes a second copy and creates the root `docs/` folder this layout exists to avoid. The deviation in full is in `openspec/specs/architecture/agent-configuration/design.md`.

- **Issue tracker** — GitHub Issues on `Esposter/Esposter`, via the `gh` CLI; PRs are not a request surface (`.agents/issue-tracker.md`).
- **Triage labels** — five canonical roles, each label string equal to its name (`.agents/triage-labels.md`).
- **Domain docs** — already written; `openspec/` is the glossary and the decision record, so no root context file or ADR folder is created (`.agents/domain.md`).

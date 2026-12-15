# Ledgers

The sweeps in flight: each one's rules owner, unit and scope. Where each unit stands is `pnpm ai:sweep:status`, read from the commit trailers rather than stored here. What a sweep is and how one is run: the `sweeps` skill.

`Scope` is the sweep's domain as git pathspecs — where its convention applies, which is not the same as where it
has rows yet. It is what the standing-resume command takes; why it is written this way, and what holds it honest,
are the `sweeps` skill's `references/standing-resume.md`.

| Ledger | Rules | Unit | Scope |
| --- | --- | --- | --- |
| [bench](bench.md) | `bench` skill | one file | `*.bench.ts` |
| [build](build.md) | `build` skill | one file | `*tsdown.config.ts` `*tsconfig*.json` `*package.json` |
| [claude-permissions](claude-permissions.md) | `claude-permissions` skill | one file | `.agents/settings.local.json` `.agents/settings.json` |
| [claude-mods](claude-mods.md) | `claude-mods` skill | one file | `packages/genshin-mods` `packages/genshin-persona/mod` `packages/genshin-persona/hooks` `packages/follow-ups/hooks` |
| [cli](cli.md) | `cli` skill | one file | `scripts/src` `packages/genshin-persona/scripts` `packages/genshin-persona/src/services/cli` |
| [comments](comments.md) | `formatting` skill | one file | `apps` `packages` `scripts` `.agents` `.github` `*.config.ts` |
| [component-reference](component-reference.md) | `genshin-parity` skill | one or more component folders | `packages/genshin-interface/src/components` `packages/genshin-world/src/components` |
| [dependencies](dependencies.md) | the `dependency-absorption` skill and `openspec/specs/architecture/dependency-admission/design.md` | one catalog entry | `pnpm-workspace.yaml` |
| [dependency-updates](dependency-updates.md) | `dependency-updates` skill | one file | `pnpm-workspace.yaml` `renovate.json` `.node-version` `.github` `*package.json` |
| [docs](docs/) | `openspec` + `readme-standards` + `skill-authoring` skills | one spec area or one skill | `openspec` `.agents/skills` `*README.md` `AGENTS.md` `CONTRIBUTING.md` `SCORE.md` |
| [duplicate-test-code](duplicate-test-code.md) | `testing` and `test-values` skills | one file | `*.test.ts` `*.test-d.ts` `*.bench.ts` |
| [embedded-recipes](embedded-recipes.md) | `skill-authoring` skill | one file | `.agents` `openspec` `*.md` |
| [error-handling](error-handling.md) | `error-handling` skill | one file | `apps` `packages` `scripts` |
| [esbabbler](esbabbler.md) | `esbabbler` skill | one file | `apps/web/app/components/Message` `apps/web/app/store/message` `apps/web/app/composables/message` `apps/web/app/services/message` `apps/web/server/services/message` `apps/web/server/services/room` `apps/web/server/trpc/routers/message` `apps/web/server/trpc/routers/room` `packages/db-schema/src/models/message` |
| [esbabbler-call](esbabbler-call.md) | `esbabbler-call` skill | one file | `apps/web/app/components/Message/Content/Call` `apps/web/app/store/message/room` `apps/web/app/composables/message/room/call` `apps/web/app/services/message/room` `apps/web/app/pages/calls` `apps/web/server/services/message/call` `apps/web/server/trpc/routers/call` `apps/web/server/api/webhooks` |
| [file-organization](file-organization/) | `file-organization` skill | one file | `apps` `packages` `scripts` |
| [folder-layering](folder-layering/) | `file-organization` skill | one file | `apps` `packages` `scripts` |
| [genshin-engine](genshin-engine.md) | `genshin-engine` skill | one file | `packages/genshin-engine` `packages/genshin-world` `apps/web/app/components/Genshin` |
| [genshin-evidence](genshin-evidence.md) | `openspec` skill and its `links-and-sources` page | one spec folder | `openspec/specs/genshin` |
| [genshin-parity](genshin-parity.md) | `genshin-parity` + `recreation-tooling` skills | one file | `packages/genshin-interface` `packages/genshin-world` `scripts/src/services/genshinParity` `scripts/src/services/genshinAssets` `scripts/src/models/genshinParity` |
| [genshin-text](genshin-text.md) | `genshin-text` skill | one file | `packages/genshin-text` `scripts/src/services/genshinText` `packages/genshin-world` `packages/genshin-interface` `packages/genshin-persona/src/localizations` `packages/genshin-persona/src/generated` `apps/web/app/composables/genshin` |
| [github-actions](github-actions.md) | `github-actions` skill | one file | `.github` |
| [invariants](invariants/) | `invariants` skill | one file | `apps` `packages` `scripts` |
| [kit-differs-from-source](kit-differs-from-source.md) | `openspec/specs/genshin/kits/README.md` on `Unsourced`, `Unclassified`, `DiffersFromSource` | one character's kit | `packages/genshin-world/src/data/kits` `openspec/specs/genshin/kits` |
| [naming](naming/) | `naming` skill | one file | `apps` `packages` `scripts` |
| [oxlint](oxlint.md) | `oxlint` skill | one file | `oxlint.config.ts` `packages/configuration` `apps` `packages` `scripts` |
| [package-scripts](package-scripts.md) | `package-scripts` skill | one file | `*package.json` |
| [pagination](pagination.md) | `pagination` skill | one file | `apps/web/app` `packages/db/src/services/pagination` `apps/web/server/trpc` |
| [pinia](pinia.md) | `pinia` skill | one file | `apps/web/app/store` |
| [pulumi-infra](pulumi-infra.md) | `pulumi-infra` skill | one file | `apps/infra` |
| [quality](quality/) | `code-review` skill — quality lane | one file | `.` |
| [routing](routing.md) | `routing` skill | one file | `apps/web/app` |
| [runtime-efficiency](runtime-efficiency.md) | `runtime-efficiency` skill | one file | `apps/web/server` `apps/web/app` `apps/web/shared` `apps/jobs` `apps/realtime` `packages/db` `packages/db-schema` `packages/keyframe-store` `packages/genshin-engine` `packages/genshin-world` `packages/pitch-transcription` `scripts` |
| [schemas](schemas.md) | `zod` + `drizzle` skills | one file | `packages/db-schema` `packages/db` `packages/db-mock` `apps/web/shared/models` `apps/web/app/models` |
| [security](security/) | `security` skill + the register of verified boundaries | one file | `.` |
| [slash-commands](slash-commands.md) | `slash-commands` skill | one file | `apps/web/app/models/message/slashCommands` `apps/web/app/services/message/slashCommands` `apps/web/app/composables/message/slashCommand` `apps/web/app/store/message/input` `apps/web/app/components/Message/Model/Message` |
| [string-utils](string-utils.md) | `string-utils` skill | one file | `apps` `packages` |
| [styling](styling.md) | `styling` + `unocss` + `responsive` skills | one file | `apps/web/app/components` `apps/web/app/pages` `apps/web/app/layouts` `apps/web/app/assets` |
| [test-values](test-values/) | `test-values` skill | one file | `*.test.ts` `*.test-d.ts` `*.bench.ts` |
| [testing](testing/) | `testing` skill | one file | `*.test.ts` `*.test-d.ts` `*.bench.ts` |
| [tiptap](tiptap.md) | `tiptap` skill | one file | `apps/web/app/components/RichTextEditor` `apps/web/app/services/richTextEditor` `apps/web/app/store/richTextEditor` `apps/web/app/components/Ui` `apps/web/app/composables/message` `apps/web/app/services/message` `apps/web/app/components/Message/Model/Message/Suggestion` `apps/web/app/components/Post` `apps/web/app/services/resource/note` |
| [trpc](trpc.md) | `trpc` skill | one file | `apps/web/server/trpc` |
| [type-level](type-level.md) | `testing` and `bench` skills | one file | `*.test-d.ts` `*.typebench.ts` |
| [typescript](typescript/) | `typescript` skill | one file | `apps` `packages` `scripts` |
| [ui-library](ui-library.md) | `ui-library` skill | one file | `apps/web/app/components` `apps/web/app/pages` `apps/web/app/layouts` |
| [ux](ux.md) | `ux` skill | one file | `apps/web/app/components` `apps/web/app/pages` |
| [vue-components](vue-components.md) | `vue-page-composition` + `vue` + `vue-component-patterns` skills | one file | `apps/web/app/components` `apps/web/app/pages` `apps/web/app/layouts` `packages/genshin-world/src/components` `packages/genshin-interface/src/components` |
| [vue-composable-patterns](vue-composable-patterns.md) | `vue-composable-patterns` skill | one file | `apps/web/app/composables` `apps/web/app/store` |
| [vue-phaserjs](vue-phaserjs.md) | `vue-phaserjs` skill | one file | `packages/vue-phaserjs` `apps/web/app/components/Dungeons` `apps/web/app/store/dungeons` `apps/web/app/composables/dungeons` `apps/web/app/services/dungeons` `apps/web/app/models/dungeons` |
| [write-once](write-once/) | `openspec/specs/architecture/write-once/design.md` and its red flags | one file | `apps` `packages` `scripts` |

Every file-based question reads the tracked files its `Scope` names: each file is a cell, and a sample cuts the open ones into clusters when it draws. Its file keeps its rules and a `| Unit | Notes |` table for the paths it holds a note on, and a file in its folder holds only that question's notes. The entity ledgers, `dependencies`, `docs`, `genshin-evidence`, `kit-differs-from-source`, `component-reference` and `quality/duplicate-code`, keep rows of their own, since each one's unit is a catalog entry, a skill, a spec folder, a kit, a component folder or a finder's tree rather than a set of files.

Some scopes are deliberately not a directory list. The quality and security lanes read any code, so narrowing them
would only hide the areas nobody has looked at; `testing` is scoped by filename because a suite sits beside
whatever it tests rather than in a tree of its own — as do `test-values` and `bench`, which read the same files for
a different question each: `testing` asks whether the file is a well-formed suite, `test-values` whether its
literals are the least ones, `bench` whether the measurement is honest.

A skill with no row here governs a session rather than a tree, or is a lens the quality lane already reads with
(`sweeps` skill, `references/ledger-files.md`). The score review is dated by the commit that rewrites `SCORE.md`, and the Nuxt `compatibilityDate` that moves with
it is the one date `SCORE.md`'s header carries, rather than a row here (the `score` skill).

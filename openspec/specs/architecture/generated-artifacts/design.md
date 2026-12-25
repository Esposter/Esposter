# Generated artifacts

Some files in this repository are written by a script from a source outside it — a map editor's file, the game's data, the community wiki's audio. They are code the repository depends on and did not author, and the standard here is one rule about where such a file lives and one about what it may share a file with.

## Where one lives

**Under a `generated/` folder in the package that consumes it, in a sub-folder named for the generator, one file per entity.** The folder name is the whole marker: no per-file header, no `.generated` suffix, no comment saying who wrote it. A reader who sees `generated/` in the path knows the file is an output, and a reader who does not sees an authored file.

| Generator                                                                                                       | Writes                                                                                                                                                                                               | Consumer                                                |
| :-------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------ |
| `pnpm tiled:gen`                                                                                                | `apps/web/shared/generated/tiled/` — value sets and typed properties per map                                                                                                                         | the dungeons game                                       |
| `pnpm zstd:gen`                                                                                                 | `apps/web/app/generated/zstd/zstd.wasm` — the browser's zstd encoder, from pinned upstream source                                                                                                    | delta content saves                                     |
| `pnpm flow-map:gen`                                                                                             | `openspec/specs/architecture/ui-library/generated/flow-map.md` — which page links to which, one flowchart                                                                                            | the UI library's spec                                   |
| `pnpm ai:voice-match --write`                                                                                   | `packages/genshin-persona/src/generated/CharacterNamePersonaReferenceMap.ts` — the reference line and its likeness per character, one map                                                            | the persona plugin                                      |
| `pnpm registry:gen`                                                                                             | `packages/db-schema/src/generated/` — every table, value set and schema namespace, and every relation part, one registry each, and the overlay's tombstone tables in `schema.ts`                     | drizzle and better-auth                                 |
| every hosted product's builder: `pnpm -C scripts genshin:assets`, `genshin:text`, the fits and the parity loops | each object under its product's scope in `public-hosted-assets`, in the two accounts, and the product's lock (`packages/genshin-world/src/generated/gameDataLock.json`) — the lock only is committed | genshin-world, fetched on demand from the hosted origin |
| `pnpm -C scripts genshin:assets stats`                                                                          | `packages/genshin-world/src/generated/talentMultipliers/TalentMultiplierLoaderMap.ts` — one entry a character, reading its record from the hosted index                                              | the world's combat                                      |

Within `apps/web`, a file only the client reads through a query suffix — the zstd encoder's `?url` — sits under `app/generated/` rather than `shared/generated/`: the server build leaves everything under `shared/` for Nitro to bundle, and Nitro cannot load a path carrying a query.

One file per entity because that is how a consumer usually reads them — a session that needs one map's types loads one module — and because a re-run then changes only the entities whose numbers moved, so the diff a review reads is the change itself rather than a rewrite of one table.

**The exception is a set the consumer reads whole.** The persona plugin's reference map is a hundred-odd one-line entries read in one import by the hook and by the runner's own check; a re-run still changes one line per character that moved, so the review reads the same diff, and the rule's other reason — a consumer that loads one entity's module as it loads one card — buys nothing at this size and would cost a file-system read per entity. A generated set stays one file per entity until its consumer reads all of it at once, and then it is one file — at the `generated/` root rather than inside a folder named for the generator, since a folder standing over a single file names only what the file already names. The sub-folder comes back the moment a second generator writes into the same package.

**Committed, because the consumer must not need the generator's inputs.** The reference map is read on every spoken reply, by a plugin copy installed on a machine with no encoder and no engine of the repository's; the tiled types are what the game is type-checked against. A generated file that only existed after a local run would make every consumer's build depend on a source the repository does not hold. A file written at `nuxt prepare` from committed sources alone is the one exception and stays gitignored, since every install writes it, as the dungeons key map does. Which hosted key map is committed and which is written at install is stated on the [hosted-assets page](../hosted-assets/design.md).

**Published, when a browser fetches it, and only its lock committed.** A data set a browser reads is published to R2 as content-addressed objects instead of committed, whether a screen reads it whole or one record at a time. The one file committed beside it is the lock that names each object's hash, so the consumer still never needs the generator's inputs and no build reads the records. Every dataset `genshin-world` reads is one, the game's tables and words and the fitted scenes alike, and what its generators still commit is code: the talent multipliers' loader map, whose entries read the published records ([hosted game data](../../genshin/hosted-game-data/design.md)).

## What one never does

**It is never edited by hand.** A wrong value is a wrong generator or a wrong input, and the fix goes there and is re-run — an edit in the output is overwritten by the next run without a trace. Each generator treats its folder as the run's whole output: it clears the folder and writes it again, so an entity the source no longer holds leaves no stale file behind. A generator whose entities cost minutes each to measure may read the previous run's records first and write an unchanged entity's back rather than measure it again — the folder is still cleared and still the run's whole output — but the choice is per entity and by name, never a diff of the folder against itself.

**An authored file never holds a generated value, and a generated file never holds an authored one.** The persona card is the person's — how the character speaks, in our words, and the reference line someone listened to and chose; the measured reference the selection computes for the same character is an entry of the generated map beside it. When both exist the precedence is resolved in code, never by copying one value into the other's file:

```mermaid
flowchart LR
    Source["A source outside the repo<br/>a map file, game data, the wiki's audio"]
    Generator["A generator script<br/>clears its folder, writes it again"]
    Generated["generated/&lt;generator&gt;/<br/>one file per entity, committed"]
    Authored["An authored file<br/>what a person chose"]
    Consumer["The consumer<br/>precedence resolved in code"]

    Source --> Generator --> Generated --> Consumer
    Authored --> Consumer
```

The plugin reads a character's reference through one function: the card's where the ear wrote one, else the generated map's, else a rule. Deleting a card's reference restores the measurement; regenerating the measurement never touches a card.

## Formatting and lint

The formatter ignores every `generated/` path (`oxfmt.config.ts`), so a format pass never rewrites generated output, and a writer of `.ts` makes its output already pass the formatter, lint and typecheck: the text goes through the formatter's API before it is written, as `formatGeneratedSource` does (the kit map's generator calls that same API directly, since `genshin-world` cannot import from `scripts`), and the generator's test holds the output to that. That is what keeps a generated `.json` holding numeric arrays out of one-number-per-line form, which would turn a few hundred records into hundreds of thousands of lines for nothing a reader gains. A script's JSON is written by `writeJsonFile` in `scripts/src/services/shared/`, which formats it with the formatter's own binary under the root config, and a generator writes its output deterministically, so a re-run with unchanged data leaves the tree clean. The binary skips a `generated/` path, so a generated JSON file is written through the API instead, by `formatGeneratedSource` in `scripts/src/services/shared/`, and a workspace test holds every tracked generated file to the formatter's form.

**Lint and typecheck read a tracked generated file like an authored one**, because only the formatter ignores `generated/` and no lint ignore pattern covers it. So the generator, not a lint directive or an ignore, is where a finding in its output is fixed: its comments are written as whole sentences, because `capitalized-comments` rejects any `//` line that opens lowercase and an autofix would capitalize one mid-sentence, and its imports and shapes are the ones the lint rules ask for, then it is re-run and the output committed. A file that is gitignored (the package barrels) is not tracked and so is not linted, which is a boundary of what lint reads, not a licence for its generator to emit code that would fail.

## Review

A regenerated folder is the emptiest thing a reviewer can read: hundreds of files carrying numbers a script derived, with the one thing worth judging — the generator. The review drops every `generated/` path before it packs a window (`EXCLUDED_PATH_PATTERNS`, and step 5 of [the review](../../infra/review/design.md)), so the folder neither counts toward a window's file cap nor reaches a reviewer, and a regeneration never fills a window on its own. The generator's own change is a separate commit that is reviewed in full.

## Key files

| File                                                                   | Role                                                                |
| :--------------------------------------------------------------------- | :------------------------------------------------------------------ |
| `apps/web/scripts/tiled/index.ts`                                      | The map generator                                                   |
| `apps/web/scripts/flowMap/index.ts`                                    | The flow map generator                                              |
| `scripts/src/voiceMatch/index.ts`                                      | Rewrites the plugin's reference map whole                           |
| `packages/db-schema/scripts/generateRegistry.ts`                       | Writes the database registries from the schema and relation folders |
| `packages/genshin-persona/src/services/cards/readPersonaModule.ts`     | Loads one character's card by path                                  |
| `packages/genshin-persona/src/services/clips/getCharacterReference.ts` | The authored reference over the generated one                       |
| `packages/configuration/oxfmt/oxfmtConfiguration.ts`                   | The formatter's ignore list                                         |

# Genshin pipeline hygiene

Exports and records use portable paths, each record has one writer, and each fit, copy and re-extraction touches only what it owns. This change is built on [pipeline provenance](../genshin-pipeline-provenance/design.md), whose stamp each fit's record carries, and its sister [pipeline acceptance](../genshin-pipeline-acceptance/design.md) closes the unit, which is the reproducibility of [Phase 0, Foundation](../genshin-phases/design.md). The hosted datasets whose records and lock change are described in [hosted game data](../../specs/genshin/hosted-game-data/design.md).

## Decisions

- **Reuse local digests between fleet listings.** Each directory gets one disposable JSON file in `CACHE_ROOT/fleet-digests`, named by the content address of its absolute path. Each regular file's key includes its name, device, inode, size, modification time and change time in nanoseconds. This relies on the filesystem updating change time on a rewrite, including one that restores modification time. The next listing drops keys for removed files. Missing or invalid cache data triggers hashing, and a failed cache write leaves the listing usable. Peer comparisons still use SHA-256 alone. The cache stays outside the transferred tree.

- **Paths are portable.** `{data-root}` is one constant, derived in one place beside the cache and state roots: `packages/shared-node/src/services/dataRoot/constants.ts`, read through the `cache` subpath that re-exports it. The fleet's parity default, the parity folder and the tools folder derive from it, the content cache from `{cache-root}`, and the Windows CLI's folder is held beside them. The character packs' default is `{data-root}/character-packs/extracted`, the folder the [characters](../../specs/genshin/characters/README.md) spec names for the extracted packs, in place of the Downloads folder. Asset and CAB maps store forward-slash paths under a logical blocks root. Mapping stages install links under local scratch space, where a different Windows volume can resolve through an absolute link. The tool-facing CAB map binds the portable map to this local directory. Rejected: keeping absolute paths and rewriting them on copy, because a copy that rewrites its paths is a second writer for every file, and a link made on one machine names a folder the other machine lacks.
- **Every record has one writer.** Each record is registered once, in one table that names the command that writes it. `references pack --kind record` reads that table and refuses a path that no row names. A record with no writer gets one when something reads it, and is retired when nothing does. The derived asset index, which the pipeline recomputes on each run, and the gate-walls archive, which nothing in the repository writes, are the first cases. One key already has two writers in the [hosted game data](../../specs/genshin/hosted-game-data/design.md) page: `catalogue/catalogue` is published both by the authored file and by the catalogue's outline fit. The fitted outlines become their own key, and the reader joins the two. Rejected: the hand-typed path list the pack takes today, which names nothing a family owns.
- **Fits write records, and only records.** A fit writes its record and the report beside it, into the records folder under `{data-root}/genshin-parity`, and never into a file a person edits. The publish reads the record from that file and puts the report's SHA-256 in its publish body. A refit of a published record (`notes`, `expression`, `instruments` and `calibrate --write`) names the hash of the record it reads in its report, and refuses to run when the record's last publish hashes differently. Rejected: in-place writes, which overwrite a file people edit and mix two histories into one; a printed report, which cannot be compared later; and a refit reading publish history unchecked, since its output would then depend on more than its exports.
- **Re-extraction replaces what its writer owns, the fleet copy compares content, and verify compares the lock.** A writer leaves no file of an earlier run in a folder it owns: the clips, shaders, avatar, interface and playlist writers clear the folder before they write (`scripts/src/services/shared/clearOwnedFolder.ts`), and the extraction builds each of its folders beside its live copy and swaps it in once the run has finished, so a run that fails keeps the export it would have replaced. The fleet hashes regular files while listing them, uses those digests in its directory manifest, and copies only files whose content differs or whose names the target lacks. Install symlinks remain local to each checkout's machine. `genshin:data verify` fails when the generated lock differs from the committed one, which is the lock at `HEAD` (`readLockAt`), and names each key that differs (`getGameDataLockDifferences`). Rejected: deciding by size and time, since a changed file of the same size passes; committing the lock by hand, which no check sees; dereferencing symlinks, which could include the installed game in a transfer; and removing a file only the target holds, which would make each copy a mirror that deletes whatever the source never made.

## How it works

Each fit writes its record and its report into one records folder, and the publish, the refit and the lock check read those records by their hashes. Portable paths let a copy made on another machine resolve its sources without rewriting them, and the fleet copy decides each file by its content, so a changed file of the same size is not missed. Either machine runs these steps, since a fit or a publish needs only the exports or the container.

```mermaid
flowchart TD
  EXTRACT["extraction and the other writers: no earlier file left in the folders each owns"] --> FIT["fit: writes its record and its report into the records folder"]
  FIT --> REFIT{"a refit's input hash equals the one its report names?"}
  REFIT -->|no| REFUSE["refused, both hashes named"]
  REFIT -->|yes| PUBLISH["publish: the report's SHA-256 in the publish body"]
  PUBLISH --> LOCK["the committed lock: verify compares it with the generated one"]
  LOCK --> COPY["fleet copy: content digests for regular files"]
```

## Gaps and the decision that closes each

The rows below are the gaps that paths, records, fits and the fleet copy leave open, with the file that shows each one and the machine that runs its step. The decision column names the decision that closes each.

| Decision           | Gap                                      | Step           | Evidence                                                                                                                                                                                                                                                                                                                                                                                             | Runs on                                                                                 |
| :----------------- | :--------------------------------------- | :------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------- |
| Paths              | Home folder restated across roots        | roots          | `scripts/src/services/genshinParity/shared/constants.ts`'s `PARITY_DIRECTORY` and `scripts/src/services/recreation/animeStudio/constants.ts`'s `TOOLS_DIRECTORY` restate it, as `packages/shared-node/src/services/cache/constants.ts`'s `CACHE_ROOT` and `scripts/src/services/fleet/data/constants.ts`'s `DEFAULT_PARITY_DIRECTORY` do                                                             | either                                                                                  |
| Records            | Derived asset index has no writer        | asset index    | `scripts/src/services/genshinAssets/world/readDerivedPathNames.ts`'s `readDerivedPathNames` computes the names on each run, and its manifest row in `packages/genshin-world/parity/references/manifest.json` has no writer                                                                                                                                                                           | either                                                                                  |
| Records            | Placements and gate walls have no writer | references     | the records are named in [recoverability](../../specs/architecture/recoverability/design.md), and the test "keeps a relative path already written with forward slashes" in `scripts/src/services/genshinParity/reference/getRecordPath.test.ts` is the only code that names the placements file                                                                                                      | game-install, by hand for the gate walls                                                |
| Records            | Packed records come from a typed list    | record packing | `referencesPackCommand`'s `run` in `scripts/src/services/genshinParity/commands/referencesPackCommand.ts` reads the record paths from the command line, and nothing names the records a family owns                                                                                                                                                                                                  | any machine with the container                                                          |
| Fits               | Fits write files people edit             | fit outputs    | `scripts/src/services/genshinAssets/shared/writeWorldData.ts`'s `writeWorldData` writes into the world data folder, which `scripts/src/services/genshinAssets/fit/fitAreaOutlines.ts`'s `fitAreaOutlines` and `scripts/src/services/genshinAssets/fit/fitRegionCamps.ts`'s `fitRegionCamps` call, and `scripts/src/services/genshinAssets/fit/fitRegionCapitals.ts`'s `fitRegionCapitals` reads back | game-exports                                                                            |
| Fits               | Fit reports are not kept                 | fit reports    | [scene derivation](../../specs/genshin/scene-derivation/design.md)'s "The Mondstadt and Sumeru ground bars" and "The city's terrace heights" items say the printed report is not kept                                                                                                                                                                                                                | game-exports                                                                            |
| Fits               | Refits read the last publish, not a file | refits         | the "A fit or a parity loop publishes its record by key" item of `.agents/skills/genshin-parity/references/data-sources.md` has the refits read the record from its last publish and never from a file                                                                                                                                                                                               | any machine with the container                                                          |
| Clearing and fleet | Re-extraction keeps stale files          | re-extraction  | `scripts/src/services/genshinAssets/shared/extractComponent.ts`'s `extractComponent` builds its three folders beside them and swaps them in, and the interface and playlist writers clear none of the folders they own, while the inventory and witness writers each write one file, which an overwrite replaces                                                                                     | game-install for the interface and playlist, game-exports for the inventory and witness |
| Clearing and fleet | Lock verify never compares the lock      | lock verify    | `verifyCommand`'s `run` in `scripts/src/services/gameData/commands/verifyCommand.ts` checks each object's hash and never the lock against the committed copy, and `scripts/src/services/hostedAssets/commitHostedAssetLock.ts`'s `commitHostedAssetLock` writes the lock and its keys file                                                                                                           | any machine                                                                             |

## Scope and order

The data root comes first, since every export, copy and derived path is made from it. The record table comes next, and the fits follow it, because each fit writes a record the table registers, and a refit depends on the report its fit keeps. Clearing, the fleet copy and the lock check do not depend on one another. Task 3.1 is the one task that waits on another change: it writes each record with the stamp from [pipeline provenance](../genshin-pipeline-provenance/design.md) task 1.2.

## Key files

| File                                                                   | Role after the change                                                               |
| :--------------------------------------------------------------------- | :---------------------------------------------------------------------------------- |
| `scripts/src/services/genshinAssets/shared/extractComponent.ts`        | Builds its three folders beside them and swaps them in once the run has finished    |
| `scripts/src/services/genshinAssets/blocks/linkBlockFiles.ts`          | Stages local links using relative paths within a volume                             |
| `scripts/src/services/genshinAssets/blocks/rebaseSource.ts`            | Writes asset sources under the logical blocks root                                  |
| `scripts/src/services/genshinAssets/world/readDerivedPathNames.ts`     | Computes the derived names for their one writer                                     |
| `scripts/src/services/genshinParity/shared/constants.ts`               | Derives the parity folder from the one data root                                    |
| `packages/shared-node/src/services/cache/constants.ts`                 | Derives the content cache from the one data root                                    |
| `scripts/src/services/fleet/data/constants.ts`                         | Derives the fleet's parity default from the one data root                           |
| `scripts/src/services/recreation/animeStudio/constants.ts`             | Places the tools under the data root                                                |
| `packages/genshin-world/parity/references/manifest.json`               | Its records section gains only the rows the record table names                      |
| `packages/genshin-world/src/services/world/readCatalogue.ts`           | Reads the catalogue and its fitted outlines, joined from their two keys             |
| `scripts/src/services/genshinAssets/shared/writeWorldData.ts`          | Writes a fit's record and report into the records folder, not the world data folder |
| `scripts/src/services/genshinAssets/fit/fitAreaOutlines.ts`            | Publishes the outlines under their own key                                          |
| `scripts/src/services/genshinAssets/fit/fitRegionCamps.ts`             | Publishes the camps as a record                                                     |
| `scripts/src/services/genshinAssets/fit/fitRegionCapitals.ts`          | Reads the published record, not a file a fit may have written                       |
| `scripts/src/services/genshinAssets/commands/fitCommand.ts`            | Publishes each record with its report                                               |
| `scripts/src/services/gameData/publishObjectsStep.ts`                  | Puts the report's SHA-256 in the publish body                                       |
| `scripts/src/services/gameData/commands/verifyCommand.ts`              | Fails when the lock differs from the committed copy                                 |
| `scripts/src/services/genshinParity/commands/referencesPackCommand.ts` | Packs only the paths the record table names                                         |
| `scripts/src/services/genshinParity/commands/notesCommand.ts`          | Checks its input hash before a refit                                                |
| `scripts/src/services/genshinParity/commands/expressionCommand.ts`     | Checks its input hash before a refit                                                |
| `scripts/src/services/genshinParity/commands/instrumentsCommand.ts`    | Checks its input hash before a refit                                                |
| `scripts/src/services/genshinParity/commands/calibrateCommand.ts`      | Checks its input hash before `calibrate --write`                                    |
| `scripts/src/services/fleet/data/selectChangedFiles.ts`                | Decides each file by its content digest                                             |
| `scripts/src/services/fleet/data/getDirectoryDigest.ts`                | Combines file and child-directory digests                                           |
| `scripts/src/services/fleet/data/getTarArguments.ts`                   | Dereferences each link into the data it points at                                   |

The change also creates these, which are named here and not linked:

```text
scripts/src/services/genshinParity/reference/
  recordTable.ts            each record, its path and its one writer command
packages/shared-node/src/services/dataRoot/
  constants.ts              the data root, and the Windows CLI's folder beside it
scripts/src/services/shared/
  clearOwnedFolder.ts       a writer's folder, cleared before it writes
scripts/src/services/gameData/
  getGameDataLockDifferences.ts   the keys the generated and committed locks differ at
{data-root}/genshin-parity/records/
  <key>.json                a fit's record, and <key>.report.txt beside it
```

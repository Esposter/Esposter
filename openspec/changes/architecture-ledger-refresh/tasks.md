# Tasks

## 1. Shapes

- [x] 1.1 Judge `genshin-evidence` against `genshin-spec-evidence`, merging them or naming the difference in their units and index rows. Verified by `pnpm -C scripts exec vitest run src/workspace/ci/precheck.test.ts` passing and the index holding one row per question.
- [x] 1.2 Judge `kit-records` against `kit-differs-from-source` the same way. Verified by the same test passing after the merge or the recorded difference.
- [x] 1.3 Resize or derive the hand-listed tooling tables in `quality`, `security` and `file-organization`, with every resized row opening at `—`. Verified by `precheck.test.ts` passing and no tooling table holding a row per file.
- [x] 1.4 Decide whether the area-split ledgers share one derived listing of areas and units, and build it if they do. Verified by `ledgerAreaUnits.test.ts` holding every area-split ledger's rows to the listing, or by the index stating why each sizes its own.
- [x] 1.5 Read every ledger's rules table for rules an enforcer now owns, and retire a ledger left with nothing to judge. Verified by `pnpm ai:sweep:ledger-coverage` reporting no row for a retired ledger and no index row naming it.
- [x] 1.6 Reopen every remaining row dated before the current rules, setting its `Swept` cell to `—`. Verified by `pnpm ai:sweep:ledger-coverage` listing those rows as open.
- [x] 1.7 Re-chunk `scripts/src/services/genshinAssets/fit` in the seven ledgers that list it (`typescript/packages`, `naming/tooling`, `invariants/tooling`, `test-values/tooling`, `write-once/tooling`, `quality/tooling` and `security/tooling`), so `getPointDistance.ts` sits in the name-ordered chunk its name falls in. The chunk holding `getMean.ts` and `getStandardDeviation.ts` and every chunk after it are full at 40 files, except the last, which holds 10 and has room, so the move cascades one file per chunk down to that last chunk, which absorbs the overflow and ends the shift. Each reshaped chunk is a new unit that reopens at `—`. Decide whether the cascade runs as one pass or after splitting the folder at a shallower boundary first. Verified by a read of each re-chunked row's names against its neighbours, since no test checks chunk order.

- [x] 1.8 Every file-based ledger reads the area list, and each area-split question is one ledger: `pnpm ai:sweep:status` derives a question's cells from the area units holding a file in its `Scope`, maps an old `<question>/<area>` trailer onto the cell its unit names, and the ledgers drop their own unit tables, keeping only rules and notes. Verified by `pnpm ai:sweep:status` listing one row per question, and the status tool's test holding a scoped question to the area units that hold its files.
- [x] 1.9 Carry the current state onto the cells in one trailer-only record commit. A cell is dated when every old row of its question that covers one of its in-scope files is dated, and each of those files is covered by a row of 40 in-scope files or fewer. The oldest date among those rows of 40 or fewer carries, with its model, and a cell whose oldest rows name different models stays open. A dated row of more than 40 in-scope files neither dates a cell nor blocks it where a row of 40 or fewer covers the same file; an undated row of any size blocks it. Prose and ambiguous cells claim nothing, and the 246 cells an undated row covers were reopened by `9b5a87a4fa`. Verified per question by the in-scope files its swept cells cover never exceeding the in-scope files its old dated rows covered, and a spot read of five carried cells against the old rows.
- [x] 1.10 `pnpm ai:sweep:sample` prints the next sample: the units to read, rarest question first, each with the questions it is judged for. Verified by its test drawing at least thirty cells per question that has thirty.

## 2. Resweep

- [ ] 2.1 Sample every question: the units `pnpm ai:sweep:sample` prints, read in full, each judged for every question listed beside it, and a `Sampled:` trailer per question naming its defects. Verified by `pnpm ai:sweep:status` listing each ledger's unread units as sampled or open.

  Handoff. Two sittings are open, their batches committed in `sitting.tar.gz` beside this page. Unpack it there with `tar -xzf sitting.tar.gz`, which gives a `sitting/` folder, and delete the archive in the commit that records the last fixer.
  - **The touched sitting** was drawn by `pnpm ai:sweep:sample --touched c88450312d..b5b28e3792` into `sitting/touched.txt` and batched into `sitting/touched-batches/`. Every batch with a `.jsonl` beside it is read. A batch with none is still owed a reader under `.agents/skills/sweeps/references/sample-reader.md`, three batches per `haiku` reader. After the last reader, run `pnpm ai:sweep:record sitting/touched-batches --fixer <fixers dir>` and dispatch the fixers under `sample-fixer.md`. Three of the read defects are what the fixers take first:
    - Account deletion cascades away the moderation records whose target is the deleted person, through the `targetUserId` foreign key, where the account-deletion spec says they are kept. The design says they go.
    - Two defects in the hosted-assets preload. A joined read inherits the first preload's abort signal in `storeHostedAssetFile.ts`. Overlapping preloads can leave the status at Idle while a newer call still downloads, in `useHostedAssetsPreload.ts`.
    - `readLoraLayer` accepts any rank, so a hostile LoRA file can hold the page for minutes.
  - **The seeded sample** is `sitting/sample.txt`, with `sitting/sample.clean.txt` its clean form, in `sitting/sample-batches/`. None of its 50 batches is read yet. It runs the same readers and fixers, then `pnpm ai:sweep:sampled sitting/sample.clean.txt <fixers dir>` writes the `Sampled:` trailers.

  Handoff, 2026-11-30 (Mac session). Both sittings are read and recorded: the clean cells landed as `d3f1d37bdd` (touched) and `b7771bf717` (sample). The fixer files are in `sitting/touched-fixers/` and `sitting/sample-fixers/`, each settled one beside its `<n>.result.jsonl`. Settled: touched 01, 04, 08, 13, 14, 24, 25 and sample 06, 08, 09, 10, 11. In flight when this was written (check each `.result.jsonl` covers every finding before treating it as done): touched 02, 03, 05, 11, 15, 17, 19, 22, 23, 26, 27. Not started: touched 06, 07, 09, 10, 12, 16, 18, 20, 21 and sample 01, 02, 03, 04, 05, 07, one haiku fixer per two or three files under `sample-fixer.md`. Then `pnpm ai:sweep:sampled sitting/sample.clean.txt sitting/sample-fixers` writes the Sampled trailers for a record commit, and the sitting folder and `sitting.tar.gz` are deleted in it. The fixers' open outcomes, each to be fixed or decided rather than left:

  ## From touched fixer 13+14 (results in sitting/touched-fixers/13,14.result.jsonl)
  - pagination: readBookmarks (bookmark.ts:29) whole list; readDataset (dataset.ts:10) capped rows; readSurveyResponseRecords (survey.ts:76); readPointsLeaderboard (achievement.ts:87). Decide paging vs named exemption in pagination design.
  - colocated useRoomObject / useUserObject test doubles shared by scheduledMessage.test.ts:29, scheduledMessageJob.test.ts:44, index.test.ts:128/91.
  - message/index.ts:90 router split into sub-routers (changes trpc.message.* client paths).
  - message/index.ts:186 createThreadFollow bare `true` -> named options (4 call sites in packages/db).
  - genshin-world tsdown.config.ts:26 directory exclusion roster -> derive from import graph (configuration barrel generator).
  - hosted-assets getHostedAssetPreloadSet.ts:21 scope prefix -> derive from url builder (shared helper home).
  - scripts getPerformanceCoreCount.test.ts:5 child-process double -> beside @esposter/shared-node's module.
  - ledger-refresh tasks.md names storeHostedAssetFile.ts, renamed holdHostedAssetFile.ts.

  ## From touched fixer 24+25
  - `.agents/ledgers` area unit ~945 KB: split into reader-sized units (area list, lead).
  - scripts/src/oxlint/sequentialLoops.test.ts:4,50 and testing.test.ts:30 suite-title convention.
  - .agents/ledgers/pagination.md:10 needs a tested sweep script (find recipe).
  - image-diffusion SessionTensor.ts names vs Python converter constants: cross-check test or generator.
  - Release.yaml:50 shared probe composite; Deploy.yaml:29 branch resolved once (verify only by release/deploy run).

  ## Lead-owned closing steps
  - counters 3.1: reword to existing paths (storage arrive/updateUsage push tests at storage.test.ts:63,81; useQuery refresh), tick with that evidence.
  - archive counters; tick program 3.1/4.1, archive program; verify count lint selectors gone; delete roadmap bullet, close roadmap.
  - fix archived relations-client design link to program design.
  - ledger-refresh: delete sitting.tar.gz in the commit recording the last fixer; Sampled trailers via `pnpm ai:sweep:sampled sitting/sample.clean.txt <fixers dir>`; then 2.2 / 2.3.
  - hosted-assets bundle size 21,167 vs recorded 16,525 — check CI bundle job.

  ## From sample fixer 09+08
  - Popover width expression copied across units (Message/Content/Call/Audio/SettingsButton.vue:91 and others): one UnoCSS shortcut or UiPopover prop.
  - dungeons PixelArtTextureKeys.ts:10 spreads and loadTilemaps.ts:20 DungeonsKeys values array (hosted-assets generator output).
  - apps/web Canvas folder has ten flat components: component-naming fold.

  ## From touched fixer 01+04+08
  - apps/jobs writeRoomImageEntries.ts room blob root: export a helper from packages/db-schema beside getRoomEmojiBlobName and use it.
  - (settled) imageStudio conversion loop stays sequential with its bounded-concurrency directive: each export needs ~28 GB.

  ## From sample fixer 06+10+11
  - useRestoreResources.ts:19 row-keyed pending in the overlay write registry.
  - packages/configuration/package.json:55 dxup plugins to the root (lockfile re-resolve).
  - genshin-world computeInteractionPrompts.ts:17 per-frame buffer (bench at two scales).
  - lint red: scripts/src/services/genshinAssets/shared/getPathHash.ts:5 lowercase comment start (from d671f0f303).

- [ ] 2.2 For each question whose sample found a defect, write the find recipe or lint rule for it and sample again; read the question unit by unit only where the defect has no mechanical shape. Verified by `pnpm ai:sweep:status` listing no open unit.
- [ ] 2.3 Archive this change once `pnpm ai:sweep:status` lists no open unit. Verified by `pnpm exec openspec archive architecture-ledger-refresh --yes` succeeding.

## 3. Decisions

- [x] 3.1 Decide whether the sweep-first rule holds for a sampled question. `.agents/skills/sweeps/references/draining.md` exempts a sampled question's open cells from the pass, so the pass is owed only for a question read unit by unit; AGENTS.md's Finishing step 3 states the rule with no such carve-out. Choose one rule, align the other to it in the same commit, and sweep the consequence. Verified by `draining.md`, `sweeps/SKILL.md`'s sample paragraph and AGENTS.md agreeing, and by `pnpm ai:sweep:status` listing the cells the decision leaves open.

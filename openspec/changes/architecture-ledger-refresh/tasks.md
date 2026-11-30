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

- [x] 2.1 Sample every question: the units `pnpm ai:sweep:sample` prints, read in full, each judged for every question listed beside it, and a `Sampled:` trailer per question naming its defects. Verified by `pnpm ai:sweep:status` listing each ledger's unread units as sampled or open.

  Still open from the sittings' fixers, every other item having landed:
  - Being finished: the eight resource column renames as one `RENAME COLUMN` migration and the `publishedContentVersion` default's verdict; the popover width, the dungeons key arrays, the bin's per-row pending, the interaction prompts' buffer, the domain screen's Back button, the vitest resolver fixture, the genshin-world exclusion roster, the hosted-asset scope prefix, the exit-gate copy, the Canvas fold and the `KIBIBYTE` copies.
  - The lead's: the program participants' padded keys normalised in D1, the second `uno.css` import the build tolerates, the shared `spawnSync` double in `scripts`, and the oxlint suites titled by their rule.

- [ ] 2.2 For each question whose sample found a defect, write the find recipe or lint rule for it and sample again; read the question unit by unit only where the defect has no mechanical shape. Verified by `pnpm ai:sweep:status` listing no open unit.
- [ ] 2.3 Archive this change once `pnpm ai:sweep:status` lists no open unit. Verified by `pnpm exec openspec archive architecture-ledger-refresh --yes` succeeding.

## 3. Decisions

- [x] 3.1 Decide whether the sweep-first rule holds for a sampled question. `.agents/skills/sweeps/references/draining.md` exempts a sampled question's open cells from the pass, so the pass is owed only for a question read unit by unit; AGENTS.md's Finishing step 3 states the rule with no such carve-out. Choose one rule, align the other to it in the same commit, and sweep the consequence. Verified by `draining.md`, `sweeps/SKILL.md`'s sample paragraph and AGENTS.md agreeing, and by `pnpm ai:sweep:status` listing the cells the decision leaves open.

# Tasks

## 1. The per-file state

- [ ] 1.1 Write `a file is swept when a trailer for its question names it and is newer than its last change` first in `getLedgerCoverage.test.ts`, then read each file's last change and every trailer's path set in one history walk.
- [ ] 1.2 Write `a trailer that names a folder covers the files under it, and one that names a deleted path covers nothing` first, then resolve path sets against the tree.
- [ ] 1.3 Write `a reopen covers the files its pathspec names` first, then apply `Reopens:` per file.

## 2. The sitting's batch

- [ ] 2.1 Write `open files are cut into batches under the line cap with neighbours together` first in `getLedgerSample.test.ts`, then draw batches of paths in place of units.
- [ ] 2.2 The reader and fixer batch files carry paths, and the commit trailer they write names the paths read.

## 3. The bridge

- [ ] 3.1 Write `a trailer naming an old unit resolves to the files that unit held` first, then write the bridge from the last committed area lists and prove the status is unchanged across it.

## 4. The cut-over

- [ ] 4.1 Remove the area files, `readPartitionUnits.ts`, `readLedgerAreas.ts`, the dead-path, unlisted-file and oversized-unit checks, and the derived rows keyed by unit; key each question's notes by path.
- [ ] 4.2 Rewrite `.agents/skills/sweeps` as built, with the rejected directory-derived direction kept in its Settled list and this change's reason beside it.
- [ ] 4.3 Add a bench of the status walk over the full history and record its magnitude in the design.
- [ ] 4.4 Delete the bridge once every earned cell has been re-dated by a pass.

# Tasks

## 1. The per-file state

- [x] 1.1 Write `a trailer naming a folder and a file dates each file of the question under them once` first in `expandLedgerEvents.test.ts`, then resolve path sets against the tree.
- [x] 1.2 A trailer from before the first day of paths covers nothing: `a trailer naming a unit from before the paths covers nothing and is dropped`.

## 2. The sample's clusters

- [x] 2.1 Write `a cluster closes at the file cap, and at a folder boundary once it holds half of it` first in `getFileClusters.test.ts`, then draw clusters of paths in place of units.
- [x] 2.2 The reader and fixer files carry the clusters' paths, and the trailer they write names the paths read.

## 3. The migration

- [x] 3.1 One commit per question restates its swept files as dated path trailers, and the status read from them equals the unit-based one apart from the files the unit model never counted.

## 4. The cut-over

- [x] 4.1 Remove the area files, the partition readers, the dead-path, unlisted-file and oversized-unit checks and the unit-keyed rows; key each question's notes by path.
- [x] 4.2 Rewrite `.agents/skills/sweeps` as built, with the rejected directory-derived direction kept in its Settled list.
- [x] 4.3 Bench the coverage, the expansion and the clustering over cell counts, committed beside each unit.

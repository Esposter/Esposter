# Sweep coverage derived per file

## Scope

Works today: every file-based question reads its cells from the one area partition, and a unit's state comes from the trailers that name that unit's exact text. This change moves the state to the file and the batch to the sitting. It does not change what a pass judges, the questions, their rules owners or the fixer and reader prompts.

## How it works

```mermaid
flowchart LR
  HIST["git history"] --> STATE["state of each file per question"]
  STATE --> SAMPLE{"open files in scope"}
  SAMPLE -->|"cut at the line cap, neighbours together"| BATCH["batch of paths"]
  BATCH --> READER["reader reads the batch in full"]
  READER --> FIXER["fixer edits and commits"]
  FIXER -->|"Ledger trailer names the paths read"| HIST
  CHANGE["a code change to a file"] -->|"newer than its trailer"| HIST
```

One pass over the history reads two things for the whole tree: the last commit that changed each file, and every trailer with the path set it names. A file's state for a question is then a comparison of two commit positions, so the status of the tree costs one history walk, not one walk per unit. A trailer's path set is resolved against the tree when read, so a deleted or renamed path covers nothing and the moved file is open once, which is the same outcome a reworded unit has today.

A batch is cut from the open files in scope: sorted by path so a folder's files read together, then closed before the line cap is passed, counting the non-blank lines of code files as the cap does today. A data file adds no lines and rides with the batch of its neighbours. The batch is drawn when a sitting starts and stored nowhere, so nothing can grow past the cap.

## Decisions

- **State at the file, batch at the sitting.** The stored unit was doing two jobs, naming what a trailer covers and sizing what a pass reads, and the second needed a hand-kept boundary. Splitting the jobs removes the boundary: a trailer names whatever a sitting read, and the sitting sizes itself.
- **Trailers carry paths.** A path set is what a commit can state without a second source, and it stays valid when a folder gains files, which a listed unit does not.
- **A bridge, not a re-sweep.** Re-dating every earned cell by hand would discard a large amount of reading. The bridge resolves an old unit's text to the files it held once, and is deleted when the passes that re-date them have run.
- **Questions keep their scope.** A question's `Scope` pathspecs still say which files it judges, so a file is a cell of a question only when its scope names it.

## Key files

| File                                                               | Role                                                                     |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| `scripts/src/services/sweeps/ledgerCoverage/readLedgerStatus.ts`   | Today's per-unit state, to become per-file                               |
| `scripts/src/services/sweeps/ledgerCoverage/getUnitFiles.ts`       | Resolves a unit to its files, the part the bridge keeps for old trailers |
| `scripts/src/services/sweeps/ledgerCoverage/readPartitionUnits.ts` | Reads the area list, removed with it                                     |
| `scripts/src/services/sweeps/ledgerCoverage/readLedgerAreas.ts`    | Lists the area files, removed with them                                  |
| `scripts/src/services/sweeps/ledgerCoverage/getLedgerSample.ts`    | Draws the units to read, to draw batches of open files                   |
| `scripts/src/services/precheck/checkLedgerUnits.ts`                | The area-list checks, removed                                            |
| `scripts/src/services/precheck/getAreaUnitSizeFindings.ts`         | The size cap on stored units, removed                                    |
| `.agents/ledgers/areas/README.md`                                  | The area list's grammar, removed                                         |
| `.agents/skills/sweeps/references/ledger-files.md`                 | The rule for ledgers and units, rewritten as built                       |

## Notes

- **Directory-derived units stay rejected.** The sweeps skill rejects deriving the stored partition from directories because a directory is not the size one pass reads. This change does not revive it: nothing is stored, and the batch is sized by the line cap at draw time, which a directory never was.
- **A file-list unit was the escape hatch.** The skill says an oversized unit is split at its directory boundaries, and the file list was the exception that became about half the partition. Cutting batches by lines makes the exception unnecessary.
- **Folder layout is not this change's.** A flat folder that should have sub-folders is the folder-layering question's finding. The cap never improved a layout, and a sitting-sized batch will not either.
- **A rename covers nothing.** A moved file is open until a pass reads it. Following renames through history was weighed and left out: it adds a git rename heuristic to a state that should be an exact comparison.
- **The cost moves to the status read.** The history walk is larger than a unit read today, and it is paid once per status or sample, so the walk's cost is measured before the cut-over and kept as a bench.

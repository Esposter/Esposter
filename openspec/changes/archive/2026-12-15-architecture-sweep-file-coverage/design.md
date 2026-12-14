# Sweep coverage derived per file

## Scope

Every file-based question reads its cells from the tracked files its `Scope` names, and a file's state comes from the trailers that name it. A pass, the questions, their rules owners and the reader and fixer prompts are unchanged.

## How it works

```mermaid
flowchart LR
  HIST["git history"] --> EXPAND["trailers resolved to files"]
  EXPAND --> STATE["state of each file per question"]
  STATE --> SAMPLE{"open files in scope"}
  SAMPLE -->|"cut at the file and byte caps, neighbours together"| CLUSTER["cluster of paths"]
  CLUSTER --> READER["reader reads the cluster in full"]
  READER --> FIXER["fixer edits and commits"]
  FIXER -->|"Ledger trailer names the paths read"| HIST
```

One read of the history gives every trailer, and each trailer's path set is resolved against one index of the tracked paths, a file under itself and every folder above it, so a lookup is one map read. The status walks each question's events once, with the changed-path test a set lookup, so its cost is linear in the cells and the events and the committed benches hold that.

A swept file stays swept until a `Reopens:` trailer covers it, and only the coverage of a clean sample is invalidated by a commit that changes a file. A cluster is cut from the open files when a sample is drawn: sorted by path, closed at the file cap or the byte cap, or at a folder boundary once it holds half the file cap. It is stored nowhere, so nothing can grow past the cap.

## Decisions

- **State at the file, cluster at the sitting.** The stored unit did two jobs, naming what a trailer covers and sizing what a pass reads, and the second needed a hand-kept boundary. Splitting the jobs removes the boundary: a trailer names whatever a sitting read, and the sample sizes the sitting.
- **Trailers carry paths.** A path set is what a commit can state without a second source, and it stays valid when a folder gains files, which a listed unit does not.
- **A migration, not a bridge.** Re-dating every earned cell by hand would discard a large amount of reading, and a bridge would keep a second resolution rule beside the path one. One commit per question restates its swept files as path trailers carrying the date and model of the original pass, and trailers from before the first day of paths cover nothing.
- **Questions keep their scope.** A question's `Scope` pathspecs still say which files it judges, so a file is a cell of a question only when its scope names it.

## Key files

| File                                                                | Role                                                                 |
| ------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `scripts/src/services/sweeps/ledgerCoverage/expandLedgerEvents.ts`  | Resolves a trailer's paths to the files it covers                    |
| `scripts/src/services/sweeps/ledgerCoverage/getPathFilesMap.ts`     | The index of tracked paths a trailer and a note row are looked up in |
| `scripts/src/services/sweeps/ledgerCoverage/getLedgerCoverage.ts`   | A cell's state from its events, bucketed per cell                    |
| `scripts/src/services/sweeps/ledgerCoverage/getFileClusters.ts`     | Cuts the open files into clusters when a sample is drawn             |
| `scripts/src/services/sweeps/ledgerCoverage/getClusterCoverages.ts` | A question's open clusters                                           |
| `scripts/src/services/precheck/getStalePathRowFindings.ts`          | Fails a note row naming a path no tracked file is at or under        |
| `.agents/skills/sweeps/references/ledger-files.md`                  | The rule for ledgers and cells                                       |

## Notes

- **Directory-derived units stay rejected.** The sweeps skill rejects deriving a stored partition from directories because a directory is not the size one pass reads. This change does not revive it: nothing is stored, and a cluster is sized by caps at draw time, which a directory never was.
- **Folder layout is not this change's.** A flat folder that should have sub-folders is the folder-layering question's finding.
- **A rename covers nothing.** A moved file is open until a pass reads it. Following renames through history was weighed and left out: it adds a git rename heuristic to a state that should be an exact comparison.
- **The migration's size is a one-time cost.** The restated trailers are a few hundred kilobytes once compressed, and the history read is the longest stage of the status because of them.

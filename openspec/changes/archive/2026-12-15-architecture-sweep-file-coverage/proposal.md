# Sweep coverage derived per file

A sweep's coverage is read from git for each file, so no hand-kept partition of the tree exists, and a sample cuts its own reading clusters from the files that are open.

## Why

The sweeps kept one partition of the tracked files, a list of units written by hand. About half of its units were explicit lists of the files in a folder, written because a folder was too large for one sitting, and those lists were the most edited lines of the ledgers: every file added to, renamed in or removed from such a folder edited a row.

## What Changes

- **Coverage is per file.** A file is swept for a question when a `Ledger:` trailer for that question names a path set containing it, and stays swept until a `Reopens:` trailer covers it; a clean sample covers the rest until a commit changes them. Nothing stores a unit or a date.
- **A trailer names paths, not a unit.** `Ledger: <question> | <path>, <path>` where a path is a file or a folder, resolved against the tree when read. Trailers from before the first day of paths are history and cover nothing.
- **A sample cuts its own clusters.** `pnpm ai:sweep:sample` takes the open files in scope, orders them by path so neighbours read together, and cuts clusters at a file and a byte cap, so the cap is a property of a cluster drawn at that moment and no stored unit can outgrow it.
- **The partition, its checks and its cap are removed.** The area files, the dead-path, unlisted-file and oversized-unit prechecks and the respell step go, and a question's notes are keyed by path.
- **The dates already earned are restated, not bridged.** One migration commit per question restates its swept files as dated path trailers, so no legacy resolution stays in the code.

## Capabilities

None: this is a tooling change with no behaviour spec (`skip_specs`), and `.agents/skills/sweeps` is rewritten as built.

This change is not breaking: no product behaviour moves, and no export of a published package is touched.

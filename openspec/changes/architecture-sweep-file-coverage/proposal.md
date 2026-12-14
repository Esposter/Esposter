# Sweep coverage derived per file

A sweep's coverage is read from git for each file, so no hand-kept partition of the tree exists, and a sitting cuts its own reading batches from the files that are open.

## Why now

The sweeps keep one partition of the tracked files, a list of units written by hand under `.agents/ledgers/areas/`. About half of its units are explicit lists of the files in a folder, written because a folder was too large for one sitting, and those lists are the most edited lines of the ledgers: every file added to, renamed in or removed from such a folder edits a row, and about two thirds of the row lines edited in recent months were these. Nearly every one of those edits rides along with a code change, so the partition taxes ordinary work, and a size cap on its units fails the land when a good change adds files. The partition also asks for a judgement it cannot make well: whether a folder is "one reading" is decided by a count of files and lines, not by anything about the code.

## What changes

- **Coverage is per file.** A file is swept for a question when a `Ledger:` trailer for that question names a path set containing it and is newer than the file's last change and than any reopen covering it; sampled and open follow the same way. Nothing stores a unit or a date.
- **A trailer names paths, not a unit.** `Ledger: <question> | <path>, <path>` where a path is a file or a folder, resolved against the tree when read.
- **A sitting cuts its own batches.** `pnpm ai:sweep:sample` takes the open files in scope, orders them by path so neighbours read together, and cuts batches at the line cap, so the cap is a property of a batch drawn at that moment and no stored unit can outgrow it.
- **The partition, its checks and its cap are removed.** The area files, the dead-path, unlisted-file and oversized-unit prechecks, the unit-keyed derived rows and the respell step go, and a question's notes are keyed by path.
- **A one-time bridge for the dates already earned.** Until a cycle of passes has re-dated them, a trailer that names an old unit resolves to the files that unit held when the bridge was written.

## Capabilities

None: this is a tooling change with no behaviour spec (`skip_specs`), and `.agents/skills/sweeps` is rewritten as built.

This change is not breaking: no product behaviour moves, and no export of a published package is touched.

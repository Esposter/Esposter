# Genshin Data Publishes

## Why

Touched-sweep fixers found game facts the code holds by hand: level coefficient tables, subarea names, quest and material ids, forging talents and the like. Each belongs in the published game data, read by its reader, so the dump stays the one source and a new game version updates them without an edit. Every item waits on the same thing, a `genshin-data` pass that rebuilds and publishes a slice, so they are one change a machine with the dump takes whole.

## What Changes

- Each fact is added to its slice's builder under `scripts/src/services/genshinAssets` or `scripts/src/services/gameData`, published, and the lock committed.
- Each reader reads the published record, and the hand-kept copy is deleted in the same change.
- The tasks are ordered easiest first: a builder field and a rename before a new dataset, and those before the two items that wait on something off the repository.

No new behaviour: every value read is the one the code holds today, unless the dump shows the held value was wrong, which the task then says.

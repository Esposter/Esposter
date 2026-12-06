# Fewer shards for a small selection

A push's [selection](../../../specs/architecture/affected-tests/design.md) is usually a small part of the suite, while every shard still pays its setup and its crawl of the imports. Lowering the shard count is one list edit in `.github/workflows/CI.yaml` and one ruleset apply, and it also slows every whole run by the same ratio. It waits for real selections to be measured rather than replayed.

## Revisit when

A week of push runs on `ai/queue` with a green base exists. Read each run's test step time and runner-minutes against a whole run's, and the nightly runs' failures that a push should have caught. Lower the count if a typical selection leaves most shards empty, and run `scripts` whole on every push if the nightly keeps naming its tests.

# Selecting from recorded test dependencies

Vitest's `experimental.recordDependencies` keeps the modules each test file loaded and has `--changed` read those records instead of walking the static graph, so a [selection](../../../specs/architecture/affected-tests/design.md) would cost almost nothing. A test file with no record runs. Each shard records only the files it ran, into one file under Vite's cache directory, so CI would have to carry that file between runs and merge eight partial copies with a step of its own, and the option is experimental.

## Revisit when

The option leaves experimental, or Vitest merges the shards' records itself.

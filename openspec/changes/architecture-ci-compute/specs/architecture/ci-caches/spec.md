## REMOVED Requirements

### Requirement: A selected run reuses the transforms an earlier selection made

**Reason**: one job selects the tests, so the shards walk no imports and need no module cache.

**Migration**: the requirement added below replaces it.

## ADDED Requirements

### Requirement: The selection reuses the transforms an earlier selection made

The job that selects a push's tests SHALL restore Vitest's module cache, and on the default branch SHALL save one when none exists for the lockfile, never one for each push. No coverage shard SHALL restore or save it.

#### Scenario: the selecting job alone carries the module cache

- **GIVEN** a push run of the default branch whose lockfile has no module cache
- **WHEN** its tests are selected
- **THEN** the selecting job saves one module cache
- **AND** later runs of that lockfile restore it and save none

## REMOVED Requirements

### Requirement: The shard count matches the required checks

**Reason**: the matrix is sized from the selection on each push, so the shard count varies from run to run, and branch protection requires only `Merge Coverage`. A per-shard `Coverage (n)` context would never report for a shard that is not started.

**Migration**: the gate requirement in the [ci-compute](../ci-compute/spec.md) and [affected-tests](../affected-tests/spec.md) deltas replaces it.

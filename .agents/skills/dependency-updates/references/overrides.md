# Overrides

Read when adding or removing an entry in the `overrides:` block of `pnpm-workspace.yaml`. The rule is in `SKILL.md`; this page is the block and what to check before removing an entry.

Temporary overrides that force a transitive dep to a safe version — the block itself is the list. Renovate reaches them like catalog entries. Each entry's comment states today's reason and the condition that removes it.

`pnpm outdated:dependencies` also compares a bare package override with the lockfile when the package has a single resolved version. This catches a range that still names an older prerelease after an install moves it forward. The package-level comparison omits overrides scoped to a parent or version selector.

A dependency added by `packageExtensions` can share a catalog version through a scoped override. Give the extension an open range and put the `catalog:` reference on the override, as the test-utils renderer does.

To test an entry, remove it, run `pnpm install --lockfile-only`, and read what the lock resolves for that package. A vulnerable or duplicate copy coming back keeps the entry. No change removes it, unless the comment names a bump it guards (a catalog move a sibling's exact pin would otherwise duplicate); then the test is a simulated move of the catalog entry, and the comment says so.

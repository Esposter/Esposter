# Removal changelog

## Why

A published package is experimental, so a removal of one of its exports is a changelog line rather than a breaking change, and [the monorepo tooling's stability decision](../../specs/architecture/monorepo-tooling/design.md#stability-every-published-package-is-experimental) says the changelog must show it. Nothing shows it today. lerna-lite writes the changelog from conventional-commit subjects, and its preset does not show a removal typed `refactor` or `fix`, so a release that removes an export publishes with no line a consumer can find.

## What Changes

- The release gate checks each removal of a published package's export against the commits since the last tag, and fails a removal that no commit in that range types as breaking.
- A removal's commit is typed `feat!` or carries a `BREAKING CHANGE:` footer, which the changelog lists under the breaking changes.
- The check's reading of what was removed is the design's [Decision](./design.md#decisions).

The commits before this change are the exceptions the monorepo tooling design already names, and are not checked.

# Removal changelog

A release gate that reads each published package's exported names at the last tag and at HEAD, and fails a removed export that no commit since that tag types as breaking, so that a consumer's break reaches the changelog under a `feat!` or `BREAKING CHANGE:` footer.

## Why not

Every package is experimental: a removal needs no breaking-change marker or changelog line. The stability decision in the [monorepo tooling spec](../../../specs/architecture/monorepo-tooling/design.md#stability-every-published-package-is-experimental) says so, which leaves the gate nothing to enforce.

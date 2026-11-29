# Test helper ownership

## Why

`setupTemporaryDirectory` exists twice: once in `packages/configuration/src/services/setupTemporaryDirectory.test.ts` and once in `packages/nuxt-security-module/src/setupTemporaryDirectory.test.ts`. Both register the same `beforeEach`/`afterEach` pair that gives each test a fresh directory and removes it, and both hold only a `describe.todo` placeholder beside it. The review that found it (issue #3579) flagged the copy as a duplicate, and deferred the fix because it needs a decision the code does not make: which package owns a helper that a standalone, separately published package and a private monorepo package would both import.

## What Changes

Decide the owner, then make one copy of the helper. The options are:

- **Keep both copies.** `nuxt-security-module` is published on its own and should not depend on a private monorepo package, so its helper stays beside it. The configuration copy then stays as its package's own.
- **Share one copy from `@esposter/shared-node`.** That is the package for Node-only tooling, and a test helper there is one import away for the configuration package. It requires `nuxt-security-module` to take a dependency on a workspace package it does not publish against, which the standalone shape rules out.

Whichever is chosen, the `describe.todo` placeholder in each file is either removed or replaced by the suite the helper is meant to have. A placeholder that only names the helper proves nothing about it.

**Done when** the decision is recorded in `design.md` beside this proposal, the duplicate it leaves is gone or its keeping is written down as the decision, and the placeholders are resolved.

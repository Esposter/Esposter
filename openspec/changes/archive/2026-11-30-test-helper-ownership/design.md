# Test helper ownership

Decides who owns `setupTemporaryDirectory`, the hook helper that gives each test a fresh directory and removes it afterwards. The question and the two options are in the [proposal](proposal.md).

## Decisions

- **Each package keeps the one copy its own suites import, and the two copies stay.** `packages/configuration/src/services/setupTemporaryDirectory.test.ts` is the one definition for the five configuration suites that use it: `autoImportDeclarationsPlugin`, `generateExports`, `getTsdownConfiguration`, `getVitestBrowserConfiguration` and `readPackageManifest`, the last of which took the hand-written pair this copy replaces. `packages/nuxt-security-module/src/setupTemporaryDirectory.test.ts` is the one definition for its two suites, `module` and `computeSubresourceIntegrityHashes`. A helper reaches a suite in its own package only: no home is reachable from both packages without a workspace cycle or a test file shipped to consumers.
  - **Sharing from `@esposter/shared-node` loses.** Configuration would take a devDependency on it, but `shared-node` already devDepends on `@esposter/configuration`, so the two form a cycle in the workspace graph. A helper placed in its source and reached from another package is what the `testing` skill's test-helper-files page forbids, and a subpath export for it ships test code to every consumer of the published package.
  - **Sharing from `@esposter/db-mock` loses.** `db-mock` is the testing skill's home for a helper two packages share, but it depends on `@esposter/configuration`, so configuration cannot devDepend on it. `nuxt-security-module` would also take Miniflare's devDependency for a helper of about ten lines.
  - **Importing configuration's copy from `nuxt-security-module` loses.** The import needs an export on the `configuration` package for a test file, so the package ships test code. It also makes a published package's suite depend on a private package's test-only file.
  - **Standalone publishing is not what decides it.** `nuxt-security-module`'s devDependencies on `@esposter/configuration` and `@esposter/shared-node` are test-only and never ship, so the publish shape does not forbid a workspace devDependency. The cycle and the shipping rule are what rule out each shared home.
- **The two copies differ in one way the decision leaves alone:** configuration's is synchronous (`mkdtempSync`), and `nuxt-security-module`'s is asynchronous to match its own hooks. Unifying them would change one package's hook shape for no test gained.
- **Each helper keeps its `describe.todo("setupTemporaryDirectory")` placeholder.** The `testing` skill requires a `describe.todo` in every helper-only `.test.ts`, since oxlint's `testing/require-suite` refuses a `.test.ts` that declares no suite, and the skill allows no other form. A helper has no suite of its own to write: the suites that consume it write into the directory it hands them, and that is where its behaviour is exercised. The placeholder is the sanctioned form here, not a stale one.

## Key files

| Path                                                                  | Role                                        |
| :-------------------------------------------------------------------- | :------------------------------------------ |
| `packages/configuration/src/services/setupTemporaryDirectory.test.ts` | The configuration package's one copy        |
| `packages/nuxt-security-module/src/setupTemporaryDirectory.test.ts`   | The nuxt-security-module package's one copy |

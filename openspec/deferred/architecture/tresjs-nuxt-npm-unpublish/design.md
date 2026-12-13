# tresjs-nuxt Unpublish From npm

Unpublishing every version of the `tresjs-nuxt` package from npm, so the name no longer resolves to any version. The package is already gone from the repository and every version is deprecated on npm, so this would only remove the name from the registry.

The deprecation was task 6.6 of [the scene components change](../../../changes/archive/2026-12-13-architecture-scene-components/tasks.md), which deferred the unpublish here.

## Why deferred

- **The deprecation already warns installers.** Every version carries a deprecation notice, and nothing in the repository depends on the name, so the unpublish would remove no working install.
- **The unpublish cannot be undone.** Once the versions are removed, no version of the name can ever be published again, so the owner has chosen not to take the step for now.
- **npm refuses it while the package is in use.** npm allows an unpublish only when no published package depends on the name, and either every version is young or the package's weekly downloads are below its policy limit. A refusal comes back as `E422`, and the dependents are checked as [the npm lifecycle page](../../../../.agents/skills/file-organization/references/npm-lifecycle.md) describes.

## Revisit when

The owner asks for the unpublish, and npm's policy admits it: no dependent remains, and every version is young or the weekly downloads are below its limit. The unpublish then runs with the owner's one-time code, following the npm lifecycle page.

## Sources

- [The npm lifecycle page](../../../../.agents/skills/file-organization/references/npm-lifecycle.md), in its section "What unpublishing costs, and when npm refuses it": the two routes npm allows an unpublish by, each only with no dependent, and the weekly-download limit the second one reads.

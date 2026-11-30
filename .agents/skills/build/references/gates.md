# The Build Gates

Read when `deps.onlyImport`, `publint` or `attw` fails a build, or when a consumer reports a module the package never referenced. The rule itself is in `SKILL.md` — a bundle leaves external only what its manifest names, and a published package is gated further; this page is what each gate catches and what the fix is.

## `deps.onlyImport` — every bundle's externals are gated

`deps.onlyImport` applies to **every** package: a bundle may leave external only what its own manifest names. It catches two different failures with one check.

- **A published package importing a _private_ sibling** passes every local check — the workspace has the sibling on disk — and resolves nothing on a fresh `npm install`. If it fires, the fix is to make the import legitimate (publish what it needs, or move the shared code somewhere published), never to widen the list.
- **A specifier that resolved to nothing.** Rolldown externalizes an unresolvable `#src/...` rather than failing, so the `dist` ships an import Node then resolves through the package's own `imports` map to a `.ts` file it cannot load. That surfaces in a _consumer_, at runtime, naming a source path the consumer never referenced — `Cannot find module .../packages/db-schema/src/services/missing.ts imported from .../db-schema/dist/index.js`. The gate turns it into a build error in the package that caused it. A generated slice a module imports is the same case until its writer has run: a writer that needs the package's own `dist` for an enum the slice is written from must write an empty placeholder of the slice first, build the package, run the writer, then build the package again so its `dist` carries the written slice rather than the placeholder — the first build is only there because it fails on the missing file before the writer can run.

`@esposter/configuration` is the one package that widens the list, because everything it externalizes is a `devDependency` and the base derives the allowlist from the runtime fields only.

`deps.onlyImport` checks that imports are declared. It cannot check that a declared dependency is actually _publishable_, and neither can publint — a private sibling sitting in `dependencies` is declared, well-formed, and still ships a package that resolves nothing on a stranger's `npm install`. That edge is the one thing about the manifest no build gate can see, so `scripts/src/workspace/packages/publishedDependencies.test.ts` asserts it instead: no published package names a private sibling in any field a consumer's package manager resolves.

## `failOnWarn` — every warning fails a package build

`getTsdownConfiguration` sets `failOnWarn`, so a warning tsdown or a plugin logs exits the build non-zero. The one exception is `suppressWarnings`, for the notice `rolldown-plugin-dts` logs on every declaration build made with `tsrs`, the Vue packages' generator. It matches the notice's exact text, so any other warning, the same notice reworded included, still fails. A new warning is fixed at its cause; the notice's entry is the only one, and it is never widened to a pattern.

## `publint` and `attw` — a published package is gated further

Absence of `private` in the manifest switches on `publint` and `attw`, in the shared factory. Both are declared once, in `@esposter/configuration`'s devDependencies, the package that owns the factory — not in each published package, and tsdown resolves them from there, so a library's manifest never lists them. Never disable one to get a build through — each marks a package that would fail on someone else's machine:

- `publint` — the manifest points at a file the package does not ship.
- `attw` — the declarations break under a resolution mode a consumer might use.

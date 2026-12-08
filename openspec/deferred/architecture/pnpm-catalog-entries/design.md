# pnpm Catalog Entries

The catalog written the way pnpm 13 reads it: the packages nested under `catalog.entries`, the pruning of unused ones set by `catalog.unused: prune` in place of `cleanupUnusedCatalogs: true`, and the repository's own readers of the catalog taught the nested shape.

Today `pnpm-workspace.yaml` holds the packages directly under `catalog:`, and pnpm warns that pnpm 13 will not read `cleanupUnusedCatalogs`. The replacement it names, `catalog.unused`, lives beside `catalog.entries`, so the warning cannot be answered without moving every catalog entry one level down.

## How it would work

```mermaid
flowchart LR
  WS["pnpm-workspace.yaml<br/>catalog.entries"] --> PNPM["pnpm install"]
  WS --> REN["Renovate npm manager"]
  WS --> OWN["the repository's readers"]
  REN -->|"schema check"| GATE{"catalog is a map of strings?"}
  GATE -->|"no"| NONE["the whole file is skipped"]
  GATE -->|"yes"| PRS["catalog and override updates"]
```

- `catalog:` keeps only `unused: prune` and `entries:`, and the packages move under `entries:`. `cleanupUnusedCatalogs` is deleted in the same change.
- The repository's readers take the entries from `catalog.entries`: the section reader the outdated report, the dependency score and the ledger coverage share, the entry parser behind it, the `@types/node` rewrite of `pnpm update:node`, and the catalog-name helper beside the workspace tests. Each one assumes an entry sits at two spaces of indent, so a quoted key one level deeper is missed and `unused: prune` reads as a package.
- A test pins each reader to the nested shape, and the old flat shape is not read after the change.

## Why deferred

- **Renovate cannot read the shape.** Its pnpm schema takes `catalog` as a map of strings, so `catalog.entries` fails the check and Renovate skips the whole `pnpm-workspace.yaml`: no catalog update and no override update, with no error anywhere a person looks. Every version here is written by Renovate, so the move would end the bot's updates for nearly every dependency ([the request to Renovate](https://github.com/renovatebot/renovate/discussions/48746)).
- **Nothing forces it yet.** pnpm 12 still reads the flat shape and `cleanupUnusedCatalogs`, and only prints the warning. The release that stops reading them has not shipped.
- **A custom manager is rejected.** A regex manager for `pnpm-workspace.yaml` would read the nested entries, but it would reimplement in configuration what the built-in manager does for a catalog, and the next change to the shape would land in a regex nobody keeps in step.
- **Dropping only `cleanupUnusedCatalogs` is rejected.** It removes the warning without moving the catalog and keeps Renovate working, but it also gives up the pruning of an entry nothing uses, which the install does today.

## Revisit when

Renovate extracts `catalog.entries`, checked with the two-directory reproduction the request describes (the `new` case extracts the catalog and the `overrides` entries), **or** pnpm 13 ships and stops reading the flat shape. The first reopens the move at no cost. The second makes it the only way left, and the readers and Renovate's support are done together.

## Cheaper interim

The flat catalog and `cleanupUnusedCatalogs: true`. The `@TODO` on that setting in `pnpm-workspace.yaml` links the request, so `pnpm ai:todos:report` shows when it is answered.

## Key files

| File                                                                           | Role                                                                |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| `pnpm-workspace.yaml`                                                          | the catalog, and the setting its deprecation names                  |
| `renovate.json`                                                                | the rules that name catalog packages; the bot's reading of the file |
| `scripts/src/services/outdatedDependencies/workspace/getSection.ts`            | the section reader the catalog readers share                        |
| `scripts/src/services/outdatedDependencies/workspace/parseWorkspaceEntries.ts` | the entry parser, which assumes two spaces of indent                |
| `scripts/src/services/updateNode/setCatalogTypesNode.ts`                       | the `@types/node` catalog rewrite                                   |
| `scripts/src/workspace/readCatalogNames.test.ts`                               | the catalog-name helper the workspace tests use                     |
| `scripts/src/services/sweeps/ledgerCoverage/LedgerUnitsMap.ts`                 | the ledger units derived from the catalog                           |

## Sources

- [pnpm's change adding `catalog.entries` and `catalog.unused`](https://github.com/pnpm/pnpm/pull/18438), and [the one adding the warning](https://github.com/pnpm/pnpm/pull/18709): the shape and the settings pnpm 13 stops reading.
- [The request to Renovate](https://github.com/renovatebot/renovate/discussions/48746): the failing schema and a reproduction.

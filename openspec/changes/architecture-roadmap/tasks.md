# Roadmap

Open work only. What was decided against is in [deferred](../../deferred/); read it before adding an item.

## Build tooling

- [ ] **Isolate the Rolldown 1.5.1 warning in the Nuxt SSR build.** Esposter builds with 1.5.0. With 1.5.1 the generated SSR entry re-exports from Vue Router and the build fails on `INEFFECTIVE_CHUNK_OPTIMIZATION`. A two-page Nuxt app built on both versions with the same Vue Router version, Cloudflare preset and entry import map disabled. It also built on 1.5.1 with SEO, Pinia and Vize enabled. Reduce Esposter's SSR chunk graph until the two Rolldown versions differ on a small fixture. A Nuxt-only fixture would locate the integration case. A standalone Rolldown fixture with the same inputs would let Rolldown maintainers evaluate the bundler's behavior. The [existing diagnostic](https://github.com/rolldown/rolldown/pull/12028) describes why the warning fires.

## Sweeps

- [ ] **Group persona services by feature.** The second cluster sample found the flat `packages/genshin-persona/src/services` directory spans about two hundred modules. Move one feature at a time, update its imports and source links, and verify its targeted plugin tests before taking up the next feature.

- [ ] **A ledger unit's "the rest" names the files no other unit of its ledger holds, and the coverage counts them that way.** The `UNIT_CELL_REST` constant in `scripts/src/services/sweeps/ledgerCoverage/constants.ts` means "the directory's files no other unit holds", but `getUnitPaths` returns the whole directory for `dir — the rest`, and `getLedgerCoverage` subtracts nothing another row names. So `apps/web/app/pages` (the rest) overlaps the `pages/clicker.vue` and `pages/user` rows, and `apps/web/app/components/Resource` overlaps the Blade, Explorer, Overview, Create, Home, RecycleBin and VersionHistory rows, so one file counts under two units and the Resource row repeats the notes of the row above it. The decision to take first is where the subtraction lands: in the coverage read, so a rest row covers its directory less the paths the other rows of its ledger name, or by naming each file a rest row must cover. Done when a rest row's coverage excludes the paths other rows name, the two `.agents/ledgers/ui-library.md` rows read as their own files only, the `— the rest` wording returns to both rows, and the notes shared by several rows sit once under the table as the ledger-files rule asks. A test proves the exclusion over an overlapping pair of rows.

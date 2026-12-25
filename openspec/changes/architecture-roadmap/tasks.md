# Roadmap

Open work only. What was decided against is in [deferred](../../deferred/); read it before adding an item.

## Architecture

- [ ] **Give the flat `genshin-persona` services directory a structure.** Its modules all sit in `packages/genshin-persona/src/services`, one folder with no grouping.
- [ ] **Subtract ledger rows in the sweep coverage code.** A ledger row's "the rest" (`UNIT_CELL_REST` in `scripts/src/services/sweeps/ledgerCoverage/constants.ts`) is meant to name only the files no other row holds, but the coverage code does not yet subtract those rows. The ledger rows that rely on it overlap until it does.

## Build tooling

- [ ] **Remove the Nitro warning exception after a clean upgrade.** The [standalone reproduction](nitro.md) isolates the cycle seen in [Linux CI](https://github.com/Esposter/Esposter/actions/runs/49986271369/job/154080232133) and on Windows. With the candidate installed, restore the strict warning handler in `apps/web/configuration/vite.ts` and run `pnpm -C apps/web build`. Keep the removal and update the warning tests only if Nitro completes without `INEFFECTIVE_CHUNK_OPTIMIZATION` after the client and SSR stages.

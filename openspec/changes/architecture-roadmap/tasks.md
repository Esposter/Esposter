# Roadmap

Open work only. What was decided against is in [deferred](../../deferred/); read it before adding an item.

## Build tooling

- [ ] **Remove the Nitro warning exception after a clean upgrade.** The [standalone reproduction](nitro.md) isolates the cycle seen in [Linux CI](https://github.com/Esposter/Esposter/actions/runs/49986271369/job/154080232133) and on Windows. With the candidate installed, restore the strict warning handler in `apps/web/configuration/vite.ts` and run `pnpm -C apps/web build`. Keep the removal and update the warning tests only if Nitro completes without `INEFFECTIVE_CHUNK_OPTIMIZATION` after the client and SSR stages.

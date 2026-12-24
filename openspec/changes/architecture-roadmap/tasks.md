# Roadmap

Open work only. What was decided against is in [deferred](../../deferred/); read it before adding an item.

## Build tooling

- [ ] **Isolate the Rolldown 1.5.1 warning in the Nitro build.** Esposter builds with Rolldown 1.5.0. On 1.5.1 the client and SSR stages finish, then Nitro emits `INEFFECTIVE_CHUNK_OPTIMIZATION` on the generated SSR entry. The failure reproduced in [Linux CI](https://github.com/Esposter/Esposter/actions/runs/49986271369/job/154080232133) and on Windows with Vue Router 5.7.5 and Vize 0.918.0. The Nitro build now logs that diagnostic and continues. Remove the exception in `apps/web/configuration/vite.ts` when a Rolldown upgrade builds cleanly without it.
  - The two-page Nuxt fixture builds on both versions with the Cloudflare preset, entry import map disabled, and SEO, Pinia and Vize enabled. The [upstream cycle fixture](https://github.com/rolldown/rolldown/tree/v1.5.1/crates/rolldown/tests/rolldown/function/chunk_optimization/ineffective_chunk_optimization_cycle) warns on both releases. The [Rolldown feedback thread](https://github.com/rolldown/rolldown/issues/11040#issuecomment-7806188150) reports the same warning in a TanStack Nitro build with a different cycle and a successful build.
  - Replaying Nitro's transformed input with either Rolldown version is quiet when the input was captured from the 1.5.0 build. Both versions warn when replaying the 1.5.1 build's input. Externalizing the other resolved modules leaves 21 app-derived modules that still warn. The generated `server.mjs` from 1.5.1 imports Vue Router's `useRoute` as `useRoute$1` and re-exports that binding. Keeping the export name and forwarding through a local function removes the warning in the reduced replay. Preserve that edge, the route's dynamic import of the SSR entry, and Nitro's entries-aware package group when reducing the SSR build to a portable fixture. [Rolldown #12241](https://github.com/rolldown/rolldown/pull/12241) is a candidate for a release bisect.

## Sweeps

- [ ] **Group persona services by feature.** The second cluster sample found the flat `packages/genshin-persona/src/services` directory spans about two hundred modules. Move one feature at a time, update its imports and source links, and verify its targeted plugin tests before taking up the next feature.

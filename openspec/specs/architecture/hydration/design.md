# Hydration — design

## Context

A server-rendered page is hydrated: the client renders the same tree again and adopts the server's DOM, and any node the two renders disagree on is a mismatch. Vue reports it, patches the node, and the reader sees a flash, a lost event handler or a wrong layout. The two renders run on different machines (a Cloudflare Worker with no screen, no clock zone and no storage, and the reader's browser), so every input one side has and the other lacks is a cause. Every route renders on the server unless `apps/web/configuration/routeRules.ts` turns `ssr` off for it.

## Decisions

### The rule: the first client render is a function of the payload alone

The client's first render reads only what the server rendered from: the payload, the cookies the server read, and the request headers it was handed. Anything only the browser knows (the viewport, the system colour scheme, the reader's zone, storage, a load event that fired before hydration) is read after hydration, or is carried into the payload by the server, or the route renders on the client alone.

### Every known cause has one mechanism

| Cause                                                                                 | Mechanism                                                                                                                 | Owner                                               |
| :------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------- |
| A date formatted in the Worker's zone and locale                                      | `<NuxtTime>`, whose prehydrate script rewrites the text from the instant before Vue hydrates; other forms lint-banned     | [date-time display](../date-time-display/design.md) |
| A label on the reader's own day boundary (`Yesterday at 14:03`)                       | The messaging routes render on the client (`ssr: false`)                                                                  | [date-time display](../date-time-display/design.md) |
| The viewport, which a Worker does not have                                            | Vuetify 0's breakpoints start both renders at no width and measure once the root suspense resolves                        | [responsive](../responsive/design.md)               |
| An imported asset's URL, root-relative on the server and absolute on the client       | `viteHooks` has a client chunk ask Nuxt's `__buildAssetsURL`, as the server does                                          | [static assets](../static-assets/design.md)         |
| The system colour scheme, which only the browser can read                             | An explicit choice rides a cookie; a system reader is resolved by a head rule and an immediate watcher                    | [design language](../design-language/design.md)     |
| Theme tokens written into adopted stylesheets, absent from the first HTML             | Vuetify 0's theme plugin with its Unhead adapter, so the tokens are in the server's HTML                                  | [UI library](../ui-library/design.md)               |
| A keyed list read answered differently on the client's replay                         | A keyed read's result rides the payload; a client-rendered route passes no key                                            | the `pagination` skill                              |
| A value a keyed read's closure writes outside a store                                 | It is written to Pinia state, which rides the payload                                                                     | the `pagination` skill                              |
| The game language, resolved from `Accept-Language` on the server                      | The resolved language and its text chunk ride the payload through `useGameText`                                           | [game text](../../genshin/game-text/design.md)      |
| The session, which better-auth's synchronous `useSession()` holds only in the browser | `useSessionData` reads the payload entry the root's `useAuthSession` wrote; the bare call is lint-banned                  | `apps/web/app/composables/auth/useSessionData.ts`   |
| Async drawings cached beneath the anime page's transition                             | `ClientOnly` renders the same skeleton on the server and first client render, then mounts the async cache after hydration | `apps/web/app/components/Anime/Carousel.vue`        |
| A template comment in a `<Transition>` slot, in development only                      | Written outside the transition, held by `templates.test.ts`; the `vue` skill's template gotchas hold the mechanism        | the `vue` skill                                     |
| An image that loaded before hydration never firing `load` in Vuetify 0's `<img>`      | `NuxtImg` as the image part's `as`, with `as="img"` lint-banned                                                           | the `styling` skill                                 |

The Vuetify 0 rows are where its defaults assume a browser-only app: its breakpoints measure the window at mount, its theme adapter writes stylesheets in the browser, and its image part listens for a `load` the server-rendered image already had. Each is configured in `apps/web/app/plugins/03.ui.ts` or replaced at the component, never patched per page. The breakpoints' measure runs on the instance the plugin provides, taken in the plugin's own body: a Nuxt hook callback can run with no injection context, where `useBreakpoints` returns a fallback whose `update` does nothing.

### A deploy proves it, page by page

A unit test sees neither render: the asset URL mismatch existed only in a production build, and the viewport one only at a desktop width. So after each deploy, `pnpm -C apps/web hydration:check --origin <site>` loads every page the deployed sitemap lists (the site's server-rendered surface, with no route list to keep) in headless Chromium at Playwright's desktop and phone presets, and fails on any hydration message Vue logs or a page that never finishes. It knows completion as an event: an init script catches the Vue app as it mounts and awaits Nuxt's `app:suspense:resolve`, so nothing is timed, and the navigation resolves on the first response rather than the `load` event, since one stalled subresource would otherwise throw a navigation timeout before the page's diagnostics are read. A page that fails is named with what its network and scripts saw: each failed request, each answer of 400 or more, each page error and a crash, since a chunk that 404s, a dropped request and a dead renderer all end as the same "never finished". It is the Deploy workflow's last step, against the environment just deployed, so a mismatch fails the deploy run it shipped in.

For a short while after a deploy some requests are still answered by the previous version, which lacks the new build's files, so a page that fails with a build file missing is loaded once more before it counts. A mismatch with every file present fails at once.

A signed-in reader sees what a guest never does — the reply button among them — so `--signed-in` loads every page a second time as the check's own user. The deploy reads `HYDRATION_CHECK_SECRET` from ESC and posts it to `POST /api/hydration-check/session`, which signs that one user in: an ordinary account with no roles, created on its first session, budgeted through the address rate limiter every route that answers before it knows its caller spends, and answered not found on a wrong secret. The run takes one session for all its pages and signs it out at the end. Each call to the route also revokes the user's earlier sessions, since better-auth extends a session read close to its end, so an expiry could not bound one that a failed run leaves behind.

**Rejected — `enableSessionForAPIKeys`:** it would let every user's API key open a full session, where a key reaches only the MCP endpoint's opted-in procedures today (`server/services/auth/apiKeyPlugin.ts`).

**Rejected — a check against a local production build in CI:** the built Worker needs the environment's secrets, a migrated local D1 and prod-shaped bindings to serve a page at all, and the deployed site has all three. **Rejected — the screenshot suite's argument (`run-app` skill):** that suite paid a production build per run and found nothing; this check pays no build, since the deploy already built, and its first run found the `/clicker` mismatch.

```mermaid
flowchart LR
  CI[CI passes] --> D[Deploy builds and ships the Workers]
  D --> S[read the deployed sitemap]
  S --> P[each page at desktop and phone, side by side]
  P --> H{Vue logged a hydration message, or never resolved?}
  H -->|yes| F[the deploy run fails, naming page and size]
  H -->|no| G[clean]
```

## Key files

| Path                                                                   | Role                                                                  |
| :--------------------------------------------------------------------- | :-------------------------------------------------------------------- |
| `apps/web/scripts/hydration/index.ts`                                  | The check: the sitemap's pages at two sizes                           |
| `apps/web/scripts/hydration/observeHydration.ts`                       | The init script reporting Nuxt's hydration end as an event            |
| `apps/web/server/api/hydration-check/session.post.ts`                  | The signed-in pass's session route                                    |
| `apps/web/server/services/hydrationCheck/openHydrationCheckSession.ts` | The secret check, the check's user and the revoke before each session |
| `.github/workflows/Deploy.yaml`                                        | Runs the check against the environment it just deployed               |
| `apps/web/app/plugins/03.ui.ts`                                        | Vuetify 0's breakpoints and theme configured for a server render      |
| `apps/web/configuration/vite.ts`                                       | `viteHooks`: one asset URL on both renders                            |
| `apps/web/configuration/routeRules.ts`                                 | The routes that render on the client alone                            |
| `apps/web/app/components/Anime/Carousel.vue`                           | The server skeleton boundary for its async cached drawings            |

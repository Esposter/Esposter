# Session store

The world session's shared state lives in Pinia stores rather than in its root: one session store holds what every feature shares (the loaded context, the events emitter, the bag and the wallet), and each feature whose state another feature reads is a store of its own. The session root starts and stops them as it mounts and unmounts, so a feature takes its inputs from a store and not from a list of options.

## How it works

```mermaid
flowchart TD
  Screen["World screen<br/>loads the tables, mounts the session"] --> Session["Session root"]
  Session -->|"start on setup, stop on unmount"| SessionStore["Session store<br/>context, events, bag, wallet"]
  FeatureStores["Feature stores<br/>mail, quests, adventure rank, ..."] -->|"read"| SessionStore
  SessionStore -->|"failed background read"| Wait["Wait for the retry delay"]
  Wait -->|"same session still active"| SessionStore
  Session -->|"mounts the pages, reads the stores for the save"| FeatureStores
  Session -->|"input reader and pause"| Frame["Frame store"]
  Frame -->|"one input read shared by the steps"| FeatureStores
```

- **The session store** (`world/session`) holds the context the session started with, the world's clock reader and the quality tier, and the one events emitter the systems react through, and the bag and wallet with their setters. `setInventory` computes the obtain events for what the bag takes in, then emits the bag change and those events, so the Archive and the Achievements hear every change to the bag. The game's tables are not here: the tables store (`store/session/tables.ts`) holds them, filled by the root before any other store starts and read by dot in each computed, and the device's settings are the settings store's (`store/session/settings.ts`), read as each session starts over the host's language and quality tier.
- **The camera store** (`store/session/camera.ts`) holds the scene context and floating origin. It watches the frame store's pause state to draw as the pause lifts. Teardown stops the watch, drops the context and resets the origin.
- **The session root** (`components/World/Session/Index.vue`) calls `start` with the loaded context and the saved bag and wallet while it is set up, and `onUnmounted(stop)` clears the store. The tables store is filled with `setTables` and cleared the same way, and the settings store's `stop` ends the watchers of its storage read. Each feature store is started and stopped the same way, so a second mount starts from nothing. `stop` aborts the signal of the session it ends, and `runInSession` applies a read's result only while the signal of the session that asked has not aborted, since the stores it writes outlive the session. The read runs through `runLoggedRead` (`packages/genshin-world/src/services/shared/runLoggedRead.ts`), the one place a store read logs its failure: a failure is logged there, and the store's own handling of a failed read runs after the log and logs nothing. A read that no longer applies logs nothing either.
- **A feature store** reads the session store and owns its own state and actions. The mailbox (`store/economy/mail.ts`) owns the mails, the delivered rows and the bag-full flag, with the claim, claim-all, delete, read and pin actions. The root reads the mails from the store when it writes the save.
- **The save** is collected from each owner's `toSave` and the remaining composable state. Owners register their [grant sources](../save-data/design.md) alongside `toSave` in the save store (`store/session/save.ts`). The sync (`composables/useWorldSaveSync.ts`) emits the combined save and one grant per tick that changed a source. It can start without creating the feature stores.
- **The frame store** (`store/session/frame.ts`) holds the host's input reader and pause callback for one session. Each frame reads input once and passes it alongside the clock to every registered step in slot order (`models/world/WorldFrameSlot.ts`). The input stays a plain object. No step needs to subscribe or patch a store to receive it. Stopping drops both callbacks and all steps, so a late frame reads nothing.

## Retrying a read

`createReadyQueue` runs callbacks when an existing prerequisite is ready. The session uses it for the first frame, [quests](../quests/design.md) for quest definitions and [commissions](../commissions/design.md) for a saved day's task tables. Callbacks already waiting run in registration order. From the moment the queue opens, new calls run synchronously, including events raised from a callback. The queue starts no reads of its own.

Use `createRetryingRead` for background data that must recover even if the player does nothing. It runs each attempt through `runInSession`. A failure schedules another attempt after `DATA_FETCH_RETRY_MS`. A fresh load cancels the pending timer. The setup scope disposes the timer on unmount, and the session signal prevents a delayed attempt from starting in a later session.

For data that can wait until the first frame, `readWhenReady` registers the same loader. It starts immediately if the frame has already drawn. A feature store calls it in `start`, never in its own setup: that setup runs once for the Pinia, while each session's `stop` clears the queue, so a registration made there would be missing from the next session. A composable of the session root calls it in its setup, which runs again with each mount. Register independent reads separately so a missing recipe table leaves the stove lookup alone. Tables that must be applied together, such as fishing points and their pools, share one read.

The [Friendship](../companionship/design.md) tables recover independently so a missing namecard cannot delay a reward. The party checks the current team on every attempt and keeps kits already in play. Both features leave timing, logging and session checks to the same code.

For [achievements](../achievements/design.md) and [tips](../load-budget/design.md), `createEventRead` keeps events in order while their tables load. Each feature creates its reader in `start` for the current session. The first event starts the read if nothing has yet. Later events join it or bring a scheduled retry forward. Achievements also pass the read to `readWhenReady`, so their definitions load once the world is ready even if no event asks for them, while the tip tables wait for an event. A screen can share the same request. On success the reader detaches the whole batch before applying it, so a new event raised during processing goes into the next batch. Events still waiting at teardown expire with the session.

For [screen data](../screens/design.md), a return visit triggers the next attempt. A claim or other player action always needs a new request from the player.

## Key files

| File                                                                                 | Role                                                                                            |
| :----------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------- |
| `packages/genshin-world/src/store/session/session.ts`                                | The session store: the context, the events emitter, the bag and the wallet                      |
| `packages/genshin-world/src/services/shared/runLoggedRead.ts`                        | The one place a store read logs its failure, and the guard a read that no longer applies passes |
| `packages/genshin-world/src/services/shared/createReadyQueue.ts`                     | Defers callbacks until a prerequisite is met and runs later calls immediately                   |
| `packages/genshin-world/src/services/shared/runLoggedRead.test.ts`                   | The result handed on while live, the failure logged once, and both silent once not live         |
| `packages/genshin-world/src/store/session/tables.ts`                                 | The game's tables, filled by the root before any other store starts                             |
| `packages/genshin-world/src/store/session/settings.ts`                               | The device's settings, read as each session starts over the host's language and tier            |
| `packages/genshin-world/src/store/session/camera.ts`                                 | The camera store: the scene context its canvas hands over, and the floating origin              |
| `packages/genshin-world/src/store/session/session.fixture.ts`                        | `startTestWorldSession`, a fresh Pinia with a started session for a suite                       |
| `packages/genshin-world/src/store/session/session.test.ts`                           | The store's start, reads, bag change and stop                                                   |
| `packages/genshin-world/src/store/session/session.bench.ts`                          | The cost of a store read against a ref read                                                     |
| `packages/genshin-world/src/store/economy/mail.ts`                                   | The mailbox, the first feature store, reading the session store                                 |
| `packages/genshin-world/src/components/World/Session/Index.vue`                      | The session root: starts the stores on setup and stops them on unmount                          |
| `packages/genshin-world/src/composables/useWorldSaveSync.ts`                         | Collects the stores' `toSave` slices into the save                                              |
| `packages/genshin-world/src/store/session/frame.ts`                                  | The per-frame registry: each feature's step, run in slot order                                  |
| `packages/genshin-world/src/store/session/frame.test.ts`                             | The slot order of the steps, and the clear when the session stops                               |
| `packages/genshin-world/src/store/session/partyDown.ts`                              | The party-down registry: each arena's claim in order, game over when none takes the fall        |
| `packages/genshin-world/src/store/session/partyDown.test.ts`                         | The claims' order, the first to take a fall, the game over fallback, and the clear on stop      |
| `packages/genshin-world/src/components/World/Session/createSessionDriver.fixture.ts` | The browser driver of a scripted session, with one Pinia for its mounts                         |
| `packages/genshin-world/src/components/World/Session/Index.browser.test.ts`          | The session's browser cases, including a store read empty between two mounts                    |

## Notes

- **Setup stores, one binding per store.** A store is `useWorld<Feature>Store` in `src/store/<feature>.ts`, with the id `world/<feature>`. Stores reach each other one way only, so the module graph has no cycle.
- **A store is mount-lifetime.** The world screen is the only mount site, so one session is live at a time and no store is keyed. A browser case mounts, unmounts and mounts again on one Pinia, and reads the session store empty between, which fails with the session's stop removed.
- **Alternatives rejected.** The session shares its state through stores, not `provide` and `inject`. The only keys injected are the scene's own (`SceneWitnessKey` and `SceneContextKey`), which the scene components read. Module-level refs are shared by every mount, so two sessions in one page corrupt each other. One store for the whole save turns the root's fields into a global with several hundred fields. A session store alone removes only a minority of the options keys, since the rest are one feature's results handed to another, which only features that own their state in a store remove.
- **Cost, measured on the Mac that gates it.** A store read costs a fraction of a microsecond more than a ref read, and the frame reads the context a few dozen times, a negligible share of its budget. The world screen's time to ready is a few seconds. The frame's cost is not measured here. The browser driver and its case, added to the store's tests, are in no build's import graph, so the package's dist is unchanged by them.
- **Pinia is a peer of `genshin-world`.** A store is a singleton the app and the package share, so the package declares Pinia as a peer, as `vue-phaserjs` does, and no build bundles it.

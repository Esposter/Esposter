# Session composition

A composition root starts, stops and wires the units of a session by hand. This standard gives the steps that find the tangle in a root and the order that unties it, so the next tangle is solved by the same process. The forms that the steps reach for are written in the `pinia` skill's `references/store-composition.md`.

## Untying a composition root

Read the root's wiring as a graph of units, and run three counts. Each count can change the answer to the next, so they run in this order.

1. **Count the arguments one unit takes from the others.** A unit that takes many values from other units is wired by the root, and each value adds a line to the root's call. A unit that reads the stores it depends on at its own setup root takes none.
2. **Find the hub.** A unit whose save or return owns keys that belong to other features is a hub. Each feature that needs its own slice then depends on the hub, and the hub's keys cannot leave it while any slice is still inside. The fix gives each feature its slice and a `toSave`, and a collector keeps only the keys that no feature owns.
3. **Find the cycle's single back-edge.** List the edges that close a cycle between units. The back-edge is the one where a source names its consumer. The fix has the consumer register a handler with the source, and the source keeps a fallback for when no handler takes the event, so the source knows no consumer.

Each pass checks the gates in the order the diagram draws them. The pass takes the first fix that applies, then counts again.

```mermaid
flowchart TD
  Count["Count the arguments each unit takes from others"] --> Hub{"Does a unit own keys that belong to other features?"}
  Hub -->|yes| Slices["Each feature owns its slice and a toSave"]
  Hub -->|no| Cycle{"Does a cycle remain between units?"}
  Cycle -->|yes| Back["The consumer registers a handler with the source"]
  Cycle -->|no| Statics{"Does a unit take static data as an argument?"}
  Statics -->|yes| Table["The tables move into one store the root fills first"]
  Statics -->|no| Done["The root holds the template, start and stop, and glue"]
  Slices --> Count
  Back --> Count
  Table --> Count
```

## Key files

| File                                                            | Role                                                                                                       |
| :-------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------- |
| `packages/genshin-world/src/components/World/Session/Index.vue` | The session root, the composition root these steps are run on                                              |
| `packages/genshin-world/src/composables/useWorldSaveSync.ts`    | The save sync: collects the registered slices into the save, and emits a grant when a grant source changes |
| `packages/genshin-world/src/store/encounters/trials.ts`         | A feature store that owns its slice and exposes `toSave`                                                   |
| `packages/genshin-world/src/store/session/frame.ts`             | A source that runs the steps its features register                                                         |
| `packages/genshin-world/src/store/session/interaction.ts`       | A source that runs the entries its features register                                                       |
| `packages/genshin-world/src/store/encounters/combat.ts`         | The unit that hands a team's fall to the party-down claims, so it names no arena                           |
| `packages/genshin-world/src/store/session/partyDown.ts`         | A source that asks the party-down claims its owners register, and falls back to game over                  |
| `packages/genshin-world/src/store/session/tables.ts`            | The store that holds the game's tables, which the root fills before any other store starts                 |
| `packages/genshin-world/src/store/session/session.ts`           | The session store, whose `runInSession` is the one guard a read settles through                            |

## Reads that settle after their session

A read a store issues in one session can settle after that session has stopped, and the store outlives the session. The session store owns the one guard for this: `runInSession` captures the signal of the session that asked and applies the result only while that signal has not aborted; `stop` aborts the signal. A store does not count sessions or hold a generation of its own, and a late read's error is silent once its session has stopped. A read that still applies logs its failure in one place, the shared `runLoggedRead` (`services/shared/runLoggedRead.ts`) that `runInSession` runs through, so no store logs a failed read of its own. The form and its example are the `pinia` skill's `references/store-composition.md`.

## Notes

- **A move that keeps its inputs does not shorten the root.** A unit that moves into a store while its call still passes the same values leaves the same lines in the root. Only a fix to the inputs, such as a slice that the feature owns or a table that the store reads itself, takes lines out.

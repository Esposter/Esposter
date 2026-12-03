# Store-owned UI state

A screen the player sees is a function of state in a store, and the action that causes the screen sets that state. The Phaser event bus is a way to tell a game object something a store cannot reach; it is never the way a screen learns that it should appear.

## The class of bug

The world dialog showed itself in a listener: `showMessages` animated the text and emitted `ShowMessage`, and `Dialog/Index.vue` set `isDialogVisible` when it heard the event. An emit with no mounted listener returns `false` and nothing else, so the flow went on, awaited a confirmation no one could give, and the dialog never appeared. The battle menu's info panel and the available-monster list held the same shape. The failure was silent, in no test (every test mocked the dialog store), and it froze the world, since the input chain stops at an open dialog.

```mermaid
flowchart LR
  A["Store action"] -->|"sets state"| S["Store state"]
  S --> U["Screen reads it"]
  A -.->|"emit, heard only if mounted"| B["Bus listener"]
  B -.->|"sets state"| S
```

The dotted path is the one this page removes. The solid path has nothing that has to be mounted, so a test of the action reads the state with no component.

## Decisions

- **The store that shows a message sets the state that shows it.** `showMessages` in the world dialog store sets the visible flag and the dialog's place, from the scene it is handed, before the first message is shown; the battle dialog store sets the info panel the same way. Alternative: keep the event and make an emit with no listener throw. Rejected: some events legitimately have no listener, a throw there would be noise, and the state would still need a mounted component to be set.
- **The `ShowMessage` event is gone.** Nothing listened to it once the two stores set their own state, so the key, its template-literal types, the scene-keyed hook and its emitter call were deleted rather than kept for later.
- **A listener that assigns a ref is a lint error.** The selector reads the assignment directly in the listener's body, so a listener that sets a ref is refused, while one that commands a game object inside a next-tick callback holds its writes one function deeper and is not matched. Alternative: ban `usePhaserListener` outright. Rejected: teleporting the player and the level-up animation are commands to Phaser objects with no store to hold them.
- **The rule starts clean.** The listeners that broke it were fixed in the change that added the rule, so no directive stands for one.

## Enforcement by rung

| Rung       | What holds                                                                                  | Where                                                                                         |
| :--------- | :------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------- |
| Structural | the store action sets the state, and the screen only reads it                               | `apps/web/app/store/dungeons/world/dialog.ts`, `apps/web/app/store/dungeons/battle/dialog.ts` |
| Lint       | a bus listener that assigns a ref in its body is refused                                    | `scripts/src/services/oxlint/selectorBan/syntaxes/restrictedListenerSyntaxes.ts`              |
| Test       | an interaction makes the dialog visible with no component mounted, and closes it on confirm | `apps/web/app/services/dungeons/scene/world/interaction/interactWithNpc.test.ts`              |

## Key files

| File                                                                             | Role                                                        |
| :------------------------------------------------------------------------------- | :---------------------------------------------------------- |
| `apps/web/app/store/dungeons/world/dialog.ts`                                    | sets the world dialog's visible state and position          |
| `apps/web/app/store/dungeons/battle/dialog.ts`                                   | brings the battle info panel up for each message            |
| `apps/web/app/store/dungeons/battle/scene.ts`                                    | holds the info panel and the available-monster list's state |
| `scripts/src/services/oxlint/selectorBan/syntaxes/restrictedListenerSyntaxes.ts` | the lint rule                                               |
| `apps/web/app/services/dungeons/scene/world/interaction/interactWithNpc.test.ts` | the interaction-to-dialog regression                        |

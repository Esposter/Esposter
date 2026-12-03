# Store-owned UI state

A screen the player sees is a function of state in a store, and the action that causes the screen sets that state. The Phaser event bus is a way to tell a game object something a store cannot reach; it is never the way a screen learns that it should appear.

## The class of bug

The world dialog showed itself in a listener: `showMessages` animated the text and emitted a ShowMessage event, and `Dialog/Index.vue` set `isDialogVisible` when it heard the event. An emit with no mounted listener returns `false` and nothing else, so the flow went on, awaited a confirmation no one could give, and the dialog never appeared. The battle menu's info panel and the available-monster list held the same shape. The failure was silent, in no test (every test mocked the dialog store), and it froze the world, since the input chain stops at an open dialog.

```mermaid
flowchart LR
  A["Store action"] -->|"sets state"| S["Store state"]
  S --> U["Screen reads it"]
  A -.->|"emit, heard only if mounted"| B["Bus listener"]
  B -.->|"sets state"| S
```

The dotted path is the one this page removes. The solid path has nothing that has to be mounted, so a test of the action reads the state with no component.

## Commands and notifications

An emit nobody hears returns `false`, which is the whole failure, so every event on the bus says which kind of event it is. The vocabulary is two interfaces, and an event is added by placing it in one.

| Kind         | Meaning of an emit nobody hears                          | Sent with           | Events                                                              |
| :----------- | :------------------------------------------------------- | :------------------ | :------------------------------------------------------------------ |
| Command      | a bug: the game object it is for is not mounted          | `sendPhaserCommand` | `levelUp`, `levelUpComplete`, `playerTeleport`                      |
| Notification | nothing: no state is waiting, which is the ordinary case | `notifyPhaser`      | `useItem`, `unuseItem`, `switchMonster`, `unswitchMonster`, effects |

A notification is a reply to whoever launched a scene: the monster party scene tells a battle state which monster was picked, and from the world menu no battle state is waiting. A command is for a game object the sender knows is on screen, so `sendPhaserCommand` throws when nothing handles it.

## Decisions

- **The store that shows a message sets the state that shows it.** `showMessages` in the world dialog store sets the visible flag and the dialog's place, from the scene it is handed, before the first message is shown; the battle dialog store sets the info panel the same way. Alternative: keep the event and make an emit with no listener throw. Rejected: some events legitimately have no listener, a throw there would be noise, and the state would still need a mounted component to be set.
- **The ShowMessage event is gone.** Nothing listened to it once the two stores set their own state, so the key, its template-literal types, the scene-keyed hook and its emitter call were deleted rather than kept for later.
- **A listener that assigns a ref is a lint error.** The selector reads the assignment directly in the listener's body, so a listener that sets a ref is refused, while one that commands a game object inside a next-tick callback holds its writes one function deeper and is not matched. Alternative: ban `usePhaserListener` outright. Rejected: teleporting the player and the level-up animation are commands to Phaser objects with no store to hold them.
- **The rule starts clean.** The listeners that broke it were fixed in the change that added the rule, so no directive stands for one.
- **A command that finds no handler throws, and a notification may not.** Alternative: make every unheard emit throw. Rejected: the monster party and the inventory scene emit their replies from the world menu too, where no state waits, so a blanket throw would be noise at the sites that are right.
- **The two kinds are two interfaces, and each helper is typed to its own.** Alternative: one helper with a flag. Rejected: a flag is a call-site choice nothing checks, where an event in the wrong interface is a type error.
- **Listening goes through the helper that removes what it adds.** A battle state listens with `createPhaserSubscriptions` and drops every listener in its `onExit`, and a component listens with `usePhaserListener`. The experience gain listened with raw `on` and `once` and removed them on its success path alone, so a state left mid-level-up left both for the next battle. Alternative: keep raw listeners and remember the `off`. Rejected: the pairing is held by memory, and a lint error on `on` and `off` holds it for every state. A raw `once` stays allowed, since it removes itself on the event it waits for.
- **A subscription terminates the listener it adds.** The emitter drops what a listener returns, so `createPhaserSubscriptions` runs each listener in a result chain that logs a rejection, and a state hands it a plain async function. A state whose listener has a game object waiting for its reply releases it on failure too, so the experience bar's gate opens even when the level-up message fails. The dialog store does the same for the message queue, in one function that the first message and every later one go through.
- **A raw `emit` is a lint error.** The bus's only emit sites are the two helpers, so the kind is a declaration at every send. A test that emits to stand in for the receiver registers a handler first, which is how the respawn test found a teleport nothing heard.

## Enforcement by rung

| Rung         | What holds                                                                                        | Where                                                                                         |
| :----------- | :------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------- |
| Structural   | the store action sets the state, and the screen only reads it                                     | `apps/web/app/store/dungeons/world/dialog.ts`, `apps/web/app/store/dungeons/battle/dialog.ts` |
| Lint         | a bus listener that assigns a ref in its body, a raw `emit`, and a raw `on` or `off`, are refused | `scripts/src/services/oxlint/selectorBan/syntaxes/restrictedListenerSyntaxes.ts`              |
| Construction | an event is a command or a notification, and each helper takes only its own                       | `apps/web/app/models/phaser/PhaserCommands.ts`                                                |
| Test         | an interaction makes the dialog visible with no component mounted, and closes it on confirm       | `apps/web/app/services/dungeons/scene/world/interaction/interactWithNpc.test.ts`              |

## Key files

| File                                                                             | Role                                                        |
| :------------------------------------------------------------------------------- | :---------------------------------------------------------- |
| `apps/web/app/store/dungeons/world/dialog.ts`                                    | sets the world dialog's visible state and position          |
| `apps/web/app/store/dungeons/battle/dialog.ts`                                   | brings the battle info panel up for each message            |
| `apps/web/app/store/dungeons/battle/scene.ts`                                    | holds the info panel and the available-monster list's state |
| `apps/web/app/services/phaser/sendPhaserCommand.ts`                              | sends a command and throws when nothing handles it          |
| `apps/web/app/services/phaser/notifyPhaser.ts`                                   | sends a notification that may go unheard                    |
| `apps/web/app/models/phaser/PhaserCommands.ts`                                   | the commands, whose loss is a bug                           |
| `apps/web/app/models/phaser/PhaserNotifications.ts`                              | the notifications, whose loss is nothing                    |
| `scripts/src/services/oxlint/selectorBan/syntaxes/restrictedListenerSyntaxes.ts` | the lint rule                                               |
| `apps/web/app/services/dungeons/scene/world/interaction/interactWithNpc.test.ts` | the interaction-to-dialog regression                        |

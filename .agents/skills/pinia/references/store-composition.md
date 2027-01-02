# Store composition

Read when a store owns a slice of persisted state, when a store must notify a consumer it should not name, or when a store takes static tables or another store's outputs as start arguments. Each form below answers a tangle that a composition root grows when it wires stores by hand. The last section is the rule that lets the root drop its wiring lines.

## A store owns its slice and exposes `toSave`

- **Problem.** A composable that gathers the save owns the slices of features that have nothing to do with one another. Every feature that needs its own slice then depends on that composable, and its keys cannot leave it while any feature's slice is still inside.
- **Form.** The store holds the state of its slice and exposes `toSave`, a function that returns the slice's part of the save. The collector gathers the `toSave` of every store that registers one, and it keeps only the keys that no feature owns. Each slice moves on its own, so the collector shrinks as the features move out of it.
- **When.** The state is persisted and only one feature writes it.
- **World saves.** Use `register(toSave, ...grantSources)` in the owning store. Pass only the refs whose changes warrant an immediate host save. Other fields still participate in the snapshot. Keep feature imports out of `useWorldSaveSync`.
- **Replaces.** A hub that lists every feature's keys, and a feature that reads the hub to write its own slice.
- **Example.** `packages/genshin-world/src/store/encounters/trials.ts` owns its `characterTrials` slice, and its `toSave` returns that slice. The store registers that `toSave` at its setup root, and the save collector gathers it with every other registration.

## A store that holds per-session state rebuilds it in `start`

- **Problem.** A store is app-lifetime, but a session's state (its random source, its enemies, its effects, its stamina pool) must start fresh each session. A store that builds that state once at setup keeps the first session's state into the next, and a store that builds it only at `start` leaves its members nullable until the session starts.
- **Form.** The setup builds the whole state from the stores it reads, valid by construction, so no member is nullable. Its `start` builds the same per-session fields again and assigns them onto the same object, so the object's identity holds for the consumers that captured it. The `start` also registers the steps and listeners the session runs, which the frame and the session clear as they stop. Anything that cannot be built at setup because it needs a started store is read at setup with a throw when it is absent, as the tables store's getter does, so the store must be first used after the stores it reads are started. A store that outlives the mount, as the settings store does, re-reads its host values at each session's start rather than keeping the first mount's.
- **When.** A store holds the state of one session, and its members are built from other stores that a session starts.
- **Replaces.** A composable built per session that a root wires by argument, and a session state held nullable until its start.
- **Example.** `packages/genshin-world/src/store/encounters/combat.ts` builds its kit context at setup and rebuilds it in `start`. The test `combat.test.ts` starts the store, mutates the session's state, and starts it again to prove the second session begins from none of it.
- **Frame input.** Read input from the second argument of a registered step, `register(slot, (frame, inputState) => ...)`. The frame store supplies one read to every step and exposes the host's current pause as `isPaused`. It releases both host callbacks on stop.

## A source calls a handler the owner registers, and names no consumer

- **Problem.** A source calls back into its consumers by name. Its callback branches on the consumers it knows, so each new consumer edits the source, and the source depends on everything it notifies.
- **Form.** The owner that must be notified registers a handler with the source, and the source runs the handlers it holds. The source keeps its own fallback for the case where no handler takes the event, so it names no consumer. The frame store, `packages/genshin-world/src/store/session/frame.ts`, takes a step with `register(slot, run)`, and the frame runs the steps in slot order and then in registration order. The interaction store, `packages/genshin-world/src/store/session/interaction.ts`, takes an entry with `register({ kind, matches, order, run })`. Both registries replace their list rather than push to it, so a registration made while the source runs waits for the next run.
- **When.** A source must notify an owner whose identity it should not know, and the owner's answer decides what the source does next.
- **Replaces.** A callback in the source that branches on consumers by name.
- **Example.** `packages/genshin-world/src/store/session/partyDown.ts` takes the party-down claims the trial and domain arenas register, each at its order in `models/world/PartyDownClaimOrder.ts`, and falls back to the game over screen when none takes the fall. Combat's `respawnParty` dispatches the fall and names no arena. A registry that fans a mutation out to another store's side effect is covered by `references/hook-registries.md`.

## A store is given static data by the store that holds it

- **Problem.** A store takes its static tables as start arguments. Its start call grows with every table it reads. A member the store builds at start needs a value the root has not passed yet, so the root supplies a placeholder, or a wrapper that forwards the value to the store.
- **Form.** One store holds the static tables, and the root fills that store before any other store starts. Each store that reads a table declares that store at its setup root and reads its refs by dot. A store takes no start argument for static data. A member built at start reads a table that already exists, so it is valid by construction and needs no placeholder and no forwarding wrapper.
- **When.** Two or more stores read the same table, or a store's start call grows with a table it only reads.
- **Replaces.** Start arguments that carry static data, and the wrapper that passes a store's table through a composable.
- **Example.** `useWorldTablesStore`, in `packages/genshin-world/src/store/session/tables.ts`, holds the game's tables as computeds. Its getter throws before the session root's `setTables` runs, so no store reads an empty table, and the root fills it before any other store starts. Each store reads the tables it needs by dot, in a computed or a function.

## A read a session issues settles into that session only

- **Problem.** A store outlives a world session, but a read it issued in one session settles after that session has stopped. Applied on arrival, its result writes into the bag, the wallet, the events or a ref of the session that replaced it.
- **Form.** The session store holds one `AbortController` for the session running. `stop` aborts it and takes a fresh one. `runInSession(read, onResult, onError?)` captures the signal of the session running when it is called, runs `read`, and calls `onResult` only while that signal has not aborted. An error of a stopped session is silent, as a read nothing is waiting on. A failure of a read that still applies is logged once, by `runLoggedRead` (`packages/genshin-world/src/services/shared/runLoggedRead.ts`), and `onError` runs after that log, so a store's callback logs nothing itself. A store holds no generation counter of its own: the signal is the guard, and the primitive that awaits makes the check.
- **When.** A store writes state after an `await` and that state belongs to one session, whether the read is a table load, a save-state read, or a deal. The write goes in `onResult`, since a write in the read body runs before the settle and no guard reaches it. A write the same in every session, such as a static module's function with no session input, needs no guard, and its line says why.
- **Retries.** For background data that must recover without another player action, call `readWhenReady(read, apply)` in the store's `start` if the data can wait until the first frame. A store's own setup runs once, while every session stop clears the queue, so a call there registers nothing for the next session. For an earlier or repeated load, use the session store's `createRetryingRead(read, apply)`. Call `load` when needed and `stop` if the feature stops before its scope does. The read must check current inputs on each attempt, as the party does for missing kits. Screen data goes through `world/records` and retries on the next visit. Never automatically retry a player action.
- **Replaces.** A generation counter read off the session, the check of it each store copied, and a store's own counter.
- **Events that need tables.** If a feature already starts its own read, use `createReadyQueue` to wait for it and handle later events synchronously. If events start the read, use `createEventRead(read, consume)` inside the feature's `start` for immutable session data. Enqueue only the input needed to process the event later. If a screen needs the same tables, pass the returned `read` and `apply` to `registerScreenRead`. Keep player commands out of the queue.

- **Example.** `packages/genshin-world/src/store/progression/commissions.ts` deals its day through `readWhenReady`. Entering a trial in `packages/genshin-world/src/store/encounters/trials.ts` is a player action and uses `runInSession` directly. The commissions, trials, statues and map suites stop the session while a read is pending.

## The composition root holds no wiring

A store that reads the stores it depends on at its own setup root, as `references/consuming-a-store.md` requires, needs no call from elsewhere to pass them those stores. A composition root that only starts and stops stores, and holds the template and the glue that a canvas or a HUD needs, has no wiring lines left. A root line that passes one store's output into another is a dependency that the receiving store should declare itself.

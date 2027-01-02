# World systems

Read when a world system is added, or one system reacts to another.

The one-line rule is in `SKILL.md`; this page is its reasoning.

Each system owns its state in a feature store or composable. For a cross-system reaction, declare the listener signature in `WorldEventMap` and use the session store's `events` (`TypedEventEmitter` from `@esposter/shared`). Register listeners during session setup or the feature's `start` so they return after the session clears them. The emitter dispatches synchronously, so commit the state listeners need before emitting (`openspec/specs/genshin/engine-architecture/design.md`).

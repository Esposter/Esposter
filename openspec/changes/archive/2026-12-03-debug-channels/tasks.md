# Tasks

## 1. The registry and the store

- [x] 1.1 Declare `DebugChannel` and the debug store: channels on, the one read of the build constant, persistence. Verify: the store's test, named after "A new channel is one member" and "A stored choice does not light a build outside development".
- [x] 1.2 Parse `?debug=` once at start, ignoring undeclared names. Verify: the parser's test, named after "An undeclared channel is refused".

## 2. The visualisers

- [x] 2.1 Create the collision and encounter layers as data layers that are never drawn, and mount one visualiser per channel at the world scene root. Remove the debug branch from `createTilemapMetadata`. Verify: a driven browser run that shows each layer on with its channel on and off with it off.
- [x] 2.2 The panel that switches a channel without a reload moved to `openspec/deferred/architecture/debug-panel/`: the query and the store's persistence carry the toggle until a second reader wants more than a reload.

## 3. Enforcement and the record

- [x] 3.1 Add the selector ban that refuses the build constant in the game's components, services and stores, with its fixtures. Verify: the selector suite.
- [x] 3.2 Archive the change into `openspec/specs/architecture/debug-channels`, add its README and AGENTS rows. Verify: the spec format tests pass and `openspec validate` is clean.

# Tasks

## 1. The registry and the store

- [ ] 1.1 Declare `DebugChannel` and its `DebugChannelMap` (title and default per channel, starting with the collision and encounter layers), and the debug store at `apps/web/app/store/debug/` (outside the game's folders, see design Decisions): channels on, the one read of the production constant, persistence. Verify: the store's test, written first and seen failing, named after "A new channel is one entry" and "A stored choice does not light a production build".
- [ ] 1.2 Parse `?debug=` once at start, ignoring undeclared names. Verify: a test named after "An undeclared channel is refused", written first and seen failing.

## 2. The visualisers

- [ ] 2.1 Create the collision and encounter layers as data layers that are never drawn, and mount one visualiser per channel at the world scene root. Remove the debug branch from `createTilemapMetadata`. Verify: a test named after "A data layer is drawn only by its visualiser", written first and seen failing, and one driven browser run that shows the layers on with the channel on and absent with it off.
- [ ] 2.2 Offer the panel in a development build only. Verify: a driven browser run that switches a channel on without a reload.

## 3. Enforcement and the record

- [ ] 3.1 Add the selector ban that refuses the production constant in the game's components, services and stores, with its fixtures. Verify: the selector suite, written first and seen failing.
- [ ] 3.2 Promote the capability into `openspec/specs/architecture/debug-channels`, add its README and AGENTS rows, and name the Genshin packages as the next adopters. Verify: the spec format tests pass and `openspec validate` is clean.

# Debug channels

## Why

Debug mode in the game is one line: `createTilemapMetadata` draws the collision and encounter layers at 0.7 alpha when `!IS_PRODUCTION`. It works, but it is the shape that becomes a million `if`s: the switch is the build environment, so it cannot be turned on in a production build or off in a dev one, it cannot be split (collision without encounters), and every future overlay (grid coordinates, NPC paths, hit boxes) would add its own environment check inside gameplay code. Every game engine solves this once, as a registry of named debug switches read by separate debug-draw code, and this repository has no such place.

## What Changes

A debug channel registry for the app: each channel is declared once, with a title and a default, in one map. A store holds which channels are on, persists the choice and answers nothing in a production build. Debug drawing moves out of gameplay code into visualiser components that read a channel, so the tilemap code no longer mentions debug at all. A `?debug=` query parameter and a panel are the toggle surface. A lint selector keeps the environment flag out of game code.

## Capabilities

- `architecture/debug-channels` (new): the registry, the store, the production gate and the visualiser rule.

## Out of scope

- User-facing settings such as skipping animations, which stay in `Settings`.
- Log levels and the tRPC logger, which are a different mechanism.
- The Genshin packages, which adopt channels in their own change once the registry exists.
- Compile-time stripping of the channel code from the production bundle beyond what the build constant already folds.

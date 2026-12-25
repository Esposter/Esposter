# Dungeons world: each tilemap declares its own gates

## Intent

The tilemap's pressure gates are declared once per tilemap, beside its other per-map facts, so the gate wiring no longer tests for the Home map. The Home-only bounds rule in the map component is a camera rule and stays, with its reason written beside it (design decision 3).

## Why

The Home pressure gate is wired by a Home-only ternary inside `createWorldGridEngine`, and `components/Dungeons/World/Map/Index.vue` restates the Home check twice (the bounds and the marker mount). `TilemapMetadataMap` already keys per-`TilemapKey` behaviour for Home, HomeBuilding1 and HomeBuilding2, so the gate's placement is a special case layered on shared infrastructure. Changing the map's shape touches the grid engine factory and the map component together, which is a design decision rather than a mechanical ripple, so it is recorded here rather than made in a review fix.

## Changes

- The gates of each tilemap are declared with its per-map facts, not tested by key in the engine factory.
- The map component mounts the gate markers from that declaration, not from a Home comparison.
- The bounds rule in the map component stays a Home rule, and its reason is written beside it.

## Capabilities

None. The behaviour a player sees does not change; this is a refactor of where the declaration lives, so `skip_specs` applies.

## Impact

- `apps/web/app/services/dungeons/gridEngine/createWorldGridEngine.ts`
- `apps/web/app/services/dungeons/tilemap/TilemapMetadataMap.ts`
- `apps/web/app/services/dungeons/tilemap/createTilemapAssets.ts`
- `apps/web/app/components/Dungeons/World/Map/Index.vue`
- `apps/web/app/services/dungeons/gridEngine/constants.ts`

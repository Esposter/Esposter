# Design

## Decisions

- **A tilemap's gates are declared beside its other per-map facts, in `TilemapMetadataMap`'s per-`TilemapKey` entries, and the grid engine factory takes them as an argument.** The factory then has no Home comparison, and a future map with a gate adds one declaration. Alternative: keep `key === TilemapKey.Home ? [HOME_PRESSURE_GATE] : []` in the factory. Rejected: the factory and the map component each restate the Home rule, so a second gate map repeats both.
- **`TilemapMetadataMap` entries that only register layer metadata stay as they are, and the gate data is a sibling map keyed by `TilemapKey` rather than a function.** `TilemapMetadataMap` is called for its side effect (`createTilemapMetadata`), so a gate list returned from it would be the first value it yields. Alternative: change its entries to return `{ gates }`. Rejected for now: it changes every entry's shape to serve one map, and the sibling map leaves `createTilemapAssets` untouched.
- **The Home-only bounds rule in `Index.vue` is left as it is unless a second map needs bounds.** It is a camera rule, not a gate rule, and the review did not name it.

## Test plan

- `apps/web/app/services/dungeons/gridEngine/createWorldGridEngine.test.ts` already asserts the Home gate closes and opens; it stays green through the move, and gains one case that a map without a declared gate has no gate.

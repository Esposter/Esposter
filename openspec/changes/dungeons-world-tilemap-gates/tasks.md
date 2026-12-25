# Tasks

Refactor only; no behaviour changes, so no spec delta.

## 1. Declaration

- [ ] 1.1 Add a per-`TilemapKey` gate declaration beside `TilemapMetadataMap`, with Home holding `HOME_PRESSURE_GATE` and the other two maps holding none. Verify: a test that a map without a declared gate yields no gates, seen failing first.
- [ ] 1.2 Pass the declared gates into `createWorldGridEngine` instead of comparing the key, and drop the ternary. Verify: `createWorldGridEngine.test.ts` stays green, and `pnpm -C apps/web typecheck` passes.

## 2. Map component

- [ ] 2.1 Mount the pressure gate markers from the declaration rather than from `tilemapKey === TilemapKey.Home` in `Index.vue`. Verify: the Home gate still draws in the running app (the `run-app` skill), and the component test, if any, stays green.

# Snezhnaya

## Queue

- [ ] `[page]` {snezhnaya-layout-exports} needs game-exports, parity-page — **Snezhnaya: the layout against the exports at the reference's camera.** `pnpm -C scripts genshin:parity passes snezhnaya --pass Layout`. Reads the placements in the witness and the scene's camera from `everfrozen-earth-location`'s `cameraPose`. Writes `scripts/src/services/genshinParity/passes/snapshots/snezhnaya.snapshot.md`. Bar: the Layout bars of [compute](../README.md#bars).
- [ ] `[page]` {snezhnaya-camera} needs game-exports, parity-page — **Snezhnaya: the camera pass.** `pnpm -C scripts genshin:parity passes snezhnaya --pass Camera`. Reads `everfrozen-earth-location`'s landmarks on the frozen layout and its `cameraPose`. Writes `scripts/src/services/genshinParity/passes/snapshots/snezhnaya.snapshot.md`. Bar: the Camera bars of [compute](../README.md#bars).
- [ ] `[page]` {snezhnaya-surface} needs game-exports, parity-page — **Snezhnaya: the surface pass.** `pnpm -C scripts genshin:parity passes snezhnaya --pass Surface`. Reads as the [surface bars](../README.md#bars) set out, its lofts' colours in `regions/snezhnaya/lofts`, and the ground family's paint. Writes `scripts/src/services/genshinParity/passes/snapshots/snezhnaya.snapshot.md` and the surface's diffs. Bar: the Surface bars of [compute](../README.md#bars).
- [ ] `[page]` {snezhnaya-light} needs game-exports, parity-page — **Snezhnaya: the light pass.** `pnpm -C scripts genshin:parity passes snezhnaya --pass Light`. Reads the night light as `everfrozen-earth-location` shows it, over the lit stone's colour at its held minute (0, provisional midnight); the frame has no sun, so its shadows are not owed and no shadow edge is read. Writes `scripts/src/services/genshinParity/passes/snapshots/snezhnaya.snapshot.md`. Bar: the Light bars of [compute](../README.md#bars).
- [ ] `[page]` {snezhnaya-atmosphere} needs game-exports, parity-page — **Snezhnaya: the atmosphere pass.** `pnpm -C scripts genshin:parity passes snezhnaya --pass Atmosphere`. Reads the reference's sky and clouds at its camera, with the outline's weather held at clear night for its frame. Writes `scripts/src/services/genshinParity/passes/snapshots/snezhnaya.snapshot.md`. Bar: the Atmosphere bars of [compute](../README.md#bars).

## Waiting

- [ ] `[page]` {snezhnaya-shape} needs game-exports, parity-page — **Snezhnaya: the shape pass.** `pnpm -C scripts genshin:parity passes snezhnaya --pass Shape`. Reads the region's lofts drawn at the reference's camera beside the exports. Writes `scripts/src/services/genshinParity/passes/snapshots/snezhnaya.snapshot.md` and the diff images. Bar: the Shape bars of [compute](../README.md#bars). Waits on the lofts' parts reader, which [compute's Open](../README.md#open) names.
- [ ] `[page]` {snezhnaya-display} needs game-exports, parity-page — **Snezhnaya: the display pass.** `pnpm -C scripts genshin:parity passes snezhnaya --pass Display`. Reads the reference at its current build. Writes `scripts/src/services/genshinParity/passes/snapshots/snezhnaya.snapshot.md`. Bar: the Display bars of [compute](../README.md#bars). Waits on the post profile's grading, which [compute's Open](../README.md#open) names.
- [ ] `[page]` {everfrozen-earth-location-score} needs game-exports, parity-page — **everfrozen-earth-location: the frame's score.** `pnpm -C scripts genshin:parity compare everfrozen-earth-location`. Reads the reference and the page's screen at its size, scored over its region clear of the logo. Writes its row of `scripts/src/services/genshinParity/shared/ParityReferenceMap.snapshot.md` and the reference, ours and difference images. Bar: the frame score's, as [compute's bars](../README.md#bars) set out. Waits on every pass of its region, which are still queued or waiting.

## Sources

- `{data-root}/genshin-parity/references/everfrozen-earth-location.png`, present on the Mac: the reference the Camera, Light and Score items read.
- `scripts/src/services/genshinParity/shared/ParityReferenceMap.ts`'s `everfrozen-earth-location` entry, its `landmarks` and the `cameraPose` solved on them, and `heldMinutes: 0` in its `props`, provisional midnight per the comment above the `props`.
- `scripts/src/services/genshinAssets/witness/DerivedAssetLandmarkMap.ts`'s `[DerivedAssetComponent.Snezhnaya]` entry, the mesh and share of each landmark the camera was solved on.
- `openspec/specs/genshin/compute/README.md` `## Bars`, the Display item's `DISPLAY_CONTRAST_GATE` and the Surface and Light gates the items link.

## Open

- [ ] **Snezhnaya's display and shape passes wait on the two facts in [compute's Open](../README.md#open).**

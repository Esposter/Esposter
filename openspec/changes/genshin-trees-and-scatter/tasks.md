## 1. Stand-ins and batches

- [x] 1.1 Draw each placed plant's stand-in at its recorded place, turn and scale, one batch per prefab. Verify: a test named after the scenario 'A placed tree stands where the game places it', rendered in the layout pass.
- [ ] 1.2 Cull plants out of view or past distance on the graphics card. Verify: a test named after the scenario 'Grass out of view is not drawn'. The test needs a WebGPU browser, and hosted CI has none (`openspec/specs/architecture/monorepo-tooling/design.md`), so it runs on a developer's machine.
- [x] 1.3 Bend grass away from the character as it passes. Verify: a test named after the scenario 'Grass bends where the character walks'.
- [ ] 1.4 Write the trail texture around the viewer from the character controller, and bend only the grass it records. Verify: tests named after the scenarios 'Grass beyond the trail stands upright' and 'The trail follows the character', seen failing first. The trail's size, resolution and fade stay provisional, as the design records.
- [ ] 1.5 Cull grass on its bent tip as well as its unbent root and top, so a tip the trail or wind bends into view is drawn. Verify: a test named after the scenario 'Grass whose bent tip enters view is drawn'. The test needs a WebGPU browser, and hosted CI has none (`openspec/specs/architecture/monorepo-tooling/design.md`), so it runs on a developer's machine.
- [x] 1.6 Leave the oak out of the scattered plants, its landmark standing it once. Verify: a test named after the scenario 'The oak stands only as its landmark', written first and seen failing.
- [x] 1.7 Share the oak's branch and leaf geometry between its landmark's cache and the placed trees' impostor bake, choosing one owner to dispose it (Landmarks disposes its cache on unmount and Plants disposes its own in a finalizer, so sharing changes who disposes). Verify: a test named after the scenario 'The oak's geometry is built once for its landmark and its impostor', written first and seen failing.
- [ ] 1.8 Read the grass trail's uploads on a WorldScreen trace once its texture uploads only while a bend's byte changes (`packages/genshin-engine/src/vegetation/stepGrassTrail.ts`). Verify: the trace counts the trail texture's uploads over a still frame before and after the change, on a developer's machine. The test needs a WebGPU browser, and hosted CI has none (`openspec/specs/architecture/monorepo-tooling/design.md`); the unit test that the upload is skipped while settled runs without one.

## 2. Species

- [x] 2.1 Show each tree's mesh near and its impostor far. Verify: a test named after the scenario 'A far tree shows its impostor'.
- [ ] 2.2 Fit each placed plant's species to its game export, costliest first, with the oak last. Verify: a test named after the scenario 'A fitted species matches its game export'. The oak's step waits on the `windrise-oak-shape` compute run.

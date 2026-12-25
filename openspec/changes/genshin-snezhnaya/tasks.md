## 1. Cold and light

- [x] 1.1 Thicken fog and snowfall with each area's chill level, from the provisional table in the design. Verify: a test named after the scenario 'A colder area has denser fog and heavier snowfall', written first and seen failing, with 'A milder area has regular snow weather' beside it.
- [ ] 1.2 Light each settlement's Kresnik's Torch as the brightest point at night, and place a factory among the nation's industrial landmarks. Verify: tests named after the scenarios 'A village's torch is the brightest light at night' and 'A factory stands among the nation's industrial landmarks'.

## 2. Vegetation and areas

- [ ] 2.1 Plant birch forests and dark conifers on the peaks. Verify: a test named after the scenarios 'A birch forest stands in snow' and 'Dark conifers stand on the peaks'.
- [x] 2.2 Show tundra grass through the snow in Volkodlak Tundra. Verify: a test named after the scenario 'Tundra grass shows through the snow in Volkodlak Tundra'.
- [x] 2.3 List the five areas and their subareas on the world map by the game's names. Verify: a test named after the scenario 'The map lists Snezhnaya's areas by the game's names'.

## 3. Snezhnograd

- [x] 3.1 Build Everfrozen Earth with Snezhnograd and the Zapolyarny Palace. Verify: a test named after the scenario 'Snezhnograd's main street is drawn in Everfrozen Earth'. Drawn as [region lofts](../../specs/genshin/region-lofts/design.md) at the game's own placements, its skyline matched to the wiki's image.
- [ ] 3.2 Build Volkodlak Tundra and White Birch Snowgrave, then Fellfrost Peak and Flamefeather Valley, in that order. Verify: tests named after the scenarios 'Tundra grass shows through the snow in Volkodlak Tundra' and 'A birch forest stands in snow'.
- [x] 3.3 Draw the game's own water in Snezhnaya in place of the world's one sea. Verify: a test named after the scenario 'The valley under Snezhnograd is dry'. Its region data holds each still water's level and shore ([water](../../specs/genshin/water/design.md)).
- [ ] 3.4 Give Everfrozen Earth's night the game's sky and haze, read off `everfrozen-earth-location` at its solved camera. Verify: a test named after the scenario 'Night haze turns the far city blue', and the region's Atmosphere pass. The sky, the haze, the snow's paint and its night light are in, with the scenario's test; the task waits on the Atmosphere pass, whose clouds are ours to redraw first: the game's stand in soft banks along the horizon and ours are flat and stepped.
- [ ] 3.5 Lay snow on Snezhnograd's roofs and ledges, by the vertex colours the game blends its snow by, which the mesh exports do not carry. Verify: a test named after the scenario 'Snow lies on Snezhnograd's roofs'.
- [ ] 3.6 Decide how Snezhnaya's open world is derived now that its capital has no place in the region capital map. Snezhnaya stays `isCapitalWorld`, so extracting it calls `readCapitalWorldPlace`, which throws "has no capital in the region capital map" (`scripts/src/services/genshinAssets/world/readCapitalWorldPlace.ts`). Either drop its `isCapitalWorld` flag, or restore a placed capital for it; the choice changes what the extraction produces. Verify: a test named after the scenario 'Snezhnaya's extraction derives its world without a capital'.

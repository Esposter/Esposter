## 1. Cold and light

- [x] 1.1 Thicken fog and snowfall with each area's chill level, from the provisional table in the design. Verify: a test named after the scenario 'A colder area has denser fog and heavier snowfall', written first and seen failing, with 'A milder area has regular snow weather' beside it.
- [ ] 1.2 Light each settlement's Kresnik's Torch as the brightest point at night, and place a factory among the nation's industrial landmarks. Verify: tests named after the scenarios 'A village's torch is the brightest light at night' and 'A factory stands among the nation's industrial landmarks'. The factory stands with its test, and the mapped lanterns stand and glow. The torch's scenario waits on telling a settlement's larger torch from its stoves: near half the villages' lanterns a street stove, "Area_Zd_Prop_Common_Relu_01", outshines the lantern.

## 2. Vegetation and areas

- [ ] 2.1 Plant birch forests and dark conifers on the peaks. Verify: a test named after the scenarios 'A birch forest stands in snow' and 'Dark conifers stand on the peaks'. The conifers stand, with their test.
- [x] 2.2 Show tundra grass through the snow in Volkodlak Tundra. Verify: a test named after the scenario 'Tundra grass shows through the snow in Volkodlak Tundra'.
- [x] 2.3 List the five areas and their subareas on the world map by the game's names. Verify: a test named after the scenario 'The map lists Snezhnaya's areas by the game's names'.

## 3. Snezhnograd

- [x] 3.1 Build Everfrozen Earth with Snezhnograd and the Zapolyarny Palace. Verify: a test named after the scenario 'Snezhnograd's main street is drawn in Everfrozen Earth'. Drawn as [region lofts](../../specs/genshin/region-lofts/design.md) at the game's own placements, its skyline matched to the wiki's image.
- [ ] 3.2 Build Volkodlak Tundra and White Birch Snowgrave, then Fellfrost Peak and Flamefeather Valley, in that order. Verify: tests named after the scenarios 'Tundra grass shows through the snow in Volkodlak Tundra' and 'A birch forest stands in snow'.
- [x] 3.3 Draw the game's own water in Snezhnaya in place of the world's one sea. Verify: a test named after the scenario 'The valley under Snezhnograd is dry'. Its region data holds each still water's level and shore ([water](../../specs/genshin/water/design.md)).
- [ ] 3.4 Give Everfrozen Earth's night the game's sky and haze, read off `everfrozen-earth-location` at its solved camera. Verify: a test named after the scenario 'Night haze turns the far city blue', and the region's Atmosphere pass. The sky, the haze, the snow's paint and its night light are in, with the scenario's test; the soft cloud banks along its horizon are in; the task waits on the Atmosphere pass.
- [x] 3.5 Lay snow on Snezhnograd's roofs and ledges, by the vertex colours the game blends its snow by, which the mesh's JSON export carries and its OBJ drops. Verify: a test named after the scenario 'Snow lies on Snezhnograd's roofs'.
- [x] 3.6 Place Snezhnaya's capital by its waypoints, as every capital is, so the region extracts though its lofts draw the city and no landmark does. `readCapitalWaypoints` reads the waypoints the game's area table files under the capital, and the extraction, the city areas and the landmark fit all take the place from it. Verify: a test named after the scenario 'A capital no landmark draws is placed by its waypoints'.
- [x] 3.7 Draw the cliffs, the rocks and the trees' snow as the game's stone shader does, and lay the walls' snow by the building shader's own height blend. `createStonePaintReader` and `createHeightBlend` follow the two shaders' programs. Verify: the reader's tests, then `everfrozen-earth-location` compared again.
- [x] 3.8 Stand the snow pines as lofts, by `checkIsLoftMesh`, and count surface a halving loses as missed. Verify: tests named after the scenario 'Dark conifers stand on the peaks' and `checkIsHalvingCloser`'s own 'a half no loft holds is not counted as a better fit'.

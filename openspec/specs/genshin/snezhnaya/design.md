# Snezhnaya

Snezhnaya's region is specified in [its proposal](../../../changes/genshin-snezhnaya/design.md), and the parts below are the built ones. Everfrozen Earth is drawn from the game's own placements: Snezhnograd with its palace, station, theatre and walls, the villages, the railway viaducts and their track, the snow pines and birches, and the cliffs of ice are all [region lofts](../region-lofts/design.md), standing on the region's fitted ground. Its Kresnik's Torches stand where the official map marks them.

## How it works

```mermaid
flowchart TD
  REACH{"Snezhnaya in reach of the camera?"} -->|"yes"| REC["regions/snezhnaya/lofts and regions/snezhnaya/plants are read"]
  REACH -->|"no"| WAIT["Not fetched or drawn"]
  REC --> LOFTS["The city, villages, viaducts and their track, the pines, birches and cliffs as lofts"]
  REC --> PLANTS["The reeds, grasses and vines"]
  REACH -->|"yes"| TORCHES["Its Kresnik's Torches, each the game's lantern at its map point"]
  REACH -->|"yes"| WATERS["Its own sea and ponds, each at its level"]
  REACH -->|"yes"| PAINT["Its ground's own paint, nearly all snow"]
  IN{"Camera in one of its areas?"} -->|"yes"| SKY["Its own sky, haze and snow weather blended in"]
```

- **A Kresnik's Torch is the game's own lantern.** The official map marks each of them, and the map's fit carries the marks onto the ground, published as a record a region (`buildKresnikTorchPlaces`, `scripts/src/services/genshinAssets/torches/buildKresnikTorchPlaces.ts`). The lantern is the prefab of the gadget the game names `Campingstove_01`, fitted as lofts whose panes glow, and drawn like a waypoint, as a [landmark model](../exploring/design.md). `readRegionKresnikTorchLandmarks` stands them on the ground, turned one way, since the map gives neither a height nor a turn.
- **The city stands where the game's does.** Nine tips of Snezhnograd's skyline, from the star over the Zapolyarny Palace to a boiler works' chimney, are matched to the wiki's image of Everfrozen Earth, and one camera at the game's own field of view projects them all onto it within the pose bar (`everfrozen-earth-location` in `scripts/src/services/genshinParity/shared/ParityReferenceMap.ts`; `DerivedAssetComponent.Snezhnaya` in `scripts/src/services/genshinAssets/witness/DerivedAssetLandmarkMap.ts`).
- **Its night is blue because its light is.** The zenith, the horizon, the clouds' colours, the haze, the sky's light and the moon's are fitted to the wiki's night image of Everfrozen Earth at its solved camera, and the moon's colour is the night light of the game's own environment profile for the region (`SNEZHNAYA_SKY`, `packages/genshin-world/src/services/snezhnaya/snezhnayaSky.ts`). The haze is solved from the share of each surface it hides in both images, by the surface's distance and height, so it lies thick in the valley and thins to a third at the city's walls and a fifth at the ridge behind. It is never fitted to the frame's mean colours: the city's lit windows and snowy roofs, not drawn yet, brighten those, and a haze fitted to them hides the city. The other hours are that profile's colours, provisional, as no published frame of the region by day is matched yet.
- **Its capital has a haze and an ambient of its own by night.** Both are solved from the palace's reference, taken from the city's square. Each of the scene's lights was drawn alone, and the share of each the game shows was solved over the walls, the great stair and the houses apart: the three agree on an ambient of almost pure blue, and on lamps a quarter as strong as the city's snow alone had suggested. What is left grows with distance from the square's far side on, which is haze, and its solved colour is close to the one the city's own profile holds. By day the haze takes the region's horizon.
- **Its near hills stand in the clouds' shade and its city in the moonlight.** In that image the hillside, the lake and the ridge are dark and the city, the far bank and one outcrop of the same snow are bright, under one high moon. So the snow in shade gives the sky's light and the snow in the open the moon's, and the [clouds' shade](../sky-and-time/design.md) is laid to fall as it does there.
- **The witness claims the ground and the lofts.** Every other mesh of the export is not drawn from it, one entry a kind: the plants, the roots, the effects, the stage planes, the stage volumes the game lights a room by and the occluders it hides things by (`packages/genshin-world/src/services/snezhnaya/SnezhnayaPartFamilyMeshRegexMap.ts`; `packages/genshin-world/src/services/snezhnaya/SnezhnayaUndrawnMeshRegexMap.ts`).
- **The flakes in the wiki's Snezhnaya frame may be falling snow.** "File:Snezhnaya.png" shows a few faint flakes; if they are the snowfall `world-snow.mkv` measures the density of, the snow is the falling snow, and if a detail of the sky, it is not.

## Key files

| File                                                                               | Role                                                      |
| :--------------------------------------------------------------------------------- | :-------------------------------------------------------- |
| `packages/genshin-world/src/services/world/readRegionKresnikTorchLandmarks.ts`     | A region's Kresnik's Torches as landmarks                 |
| `packages/genshin-world/src/services/snezhnaya/snezhnayaSky.ts`                    | Its sky by the hour, its haze and its clouds              |
| `packages/genshin-world/src/services/snezhnaya/SnezhnayaPartFamilyMeshRegexMap.ts` | The game's meshes the ground and the lofts stand in for   |
| `packages/genshin-world/src/services/snezhnaya/SnezhnayaUndrawnMeshRegexMap.ts`    | The rest of the export, claimed as not drawn yet, by kind |

## Notes

- **The larger torches stand among the lofts.** The wiki names three sizes. The mapped ones are the small lanterns. The medium one, of a wood stove's size, is the slatted stove "Area_Zd_Prop_Common_Relu_01", whose dome, round window and pipe the wiki's picture shows, with the city's own in red and gold, "Area_Zd_Prop_ZDB_Relu_01". They are drawn and glow as lofts, and are not landmarks. The great one is indoors, in Snezhnograd's hearth, and is not drawn.
- **The clouds overhead are still flat and stepped.** The banks along the horizon are soft and painted ([sky and time](../sky-and-time/design.md)), placed by a seed whose largest stands behind the ridge right of the palace, where the game's does in the wiki's image. The few small clouds above them keep the sky's own stepped noise, where the game's are soft.
- **A torch lights no ground.** Its panes glow and bloom at night, brighter than any window or lamp of the villages it stands in. The light it throws round it is not drawn: every surface is lit by the region's lamps record, which holds the lights standing in the game's own layers ([region lamps](../region-lamps/design.md)), and a torch is drawn as a landmark, which adds no lamp to it.

## Sources

- [Snezhnaya](https://genshin-impact.fandom.com/wiki/Snezhnaya), Genshin Impact Wiki: Kresnik's Torch in every settlement, and the nation's factories and capital.
- [Kresnik's Torch](https://genshin-impact.fandom.com/wiki/Kresnik%27s_Torch), Genshin Impact Wiki: its three sizes, and a picture of the small and the medium one.

## Open

- [ ] **Provisional: how thick the capital's haze is by day** — no source yet: it is solved at night, and no picture taken in the city by day is matched. A daytime picture from the city's streets settles it.
- [ ] **the mapped torch is the gadget `Campingstove_01`** — no source yet: the map's marks name no gadget and no group script is read, so the prefab is chosen by its shape, which matches the wiki's picture of the Mini Kresnik's Torch, and by its place among the nation's own gadgets (`{data-root}/genshin-parity/text/ExcelBinOutput/GadgetExcelConfigData.json`, id 73094121).
- [ ] **The wiki's Snezhnaya image shows a few faint flakes** — no source yet: the "File:Snezhnaya.png" wiki image is not on disk, and no file of that name is under `{cache-root}` or `{data-root}/genshin-parity`; a copy of that image settles it.
- [ ] **The snowfall's density is measured in a clip** — no source yet: `world-snow.mkv` is not in `{data-root}/genshin-parity/captures/`.

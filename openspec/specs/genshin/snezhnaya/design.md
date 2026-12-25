# Snezhnaya

Snezhnaya's region is specified in [its proposal](../../../changes/genshin-snezhnaya/design.md), and the parts below are the built ones. Everfrozen Earth is drawn from the game's own placements: Snezhnograd with its palace, station, theatre and walls, the villages, the railway viaducts and the cliffs of ice are all [region lofts](../region-lofts/design.md), standing on the region's fitted ground. The torch is a generator nothing places yet.

## How it works

```mermaid
flowchart TD
  REACH{"Snezhnaya in reach of the camera?"} -->|"yes"| REC["regions/snezhnaya/lofts and regions/snezhnaya/plants are read"]
  REACH -->|"no"| WAIT["Not fetched or drawn"]
  REC --> LOFTS["Snezhnograd, the villages, the viaducts and the cliffs as lofts"]
  REC --> PLANTS["The reeds, grasses and vines"]
  REACH -->|"yes"| WATERS["Its own sea and ponds, each at its level"]
  REACH -->|"yes"| PAINT["Its ground's own paint, nearly all snow"]
  IN{"Camera in one of its areas?"} -->|"yes"| SKY["Its own sky, haze and snow weather blended in"]
```

- **Kresnik's Torch is two geometries for two materials.** The stone is a faceted lathe stack of a stepped plinth, a tapering shaft and a cup brazier, and the flame is a lathe of its silhouette standing in the cup at the brazier's rim, raised by `TORCH_HEIGHT` (`packages/genshin-world/src/services/snezhnaya/createKresnikTorchGeometry.ts`).
- **The city stands where the game's does.** Nine tips of Snezhnograd's skyline, from the star over the Zapolyarny Palace to a boiler works' chimney, are matched to the wiki's image of Everfrozen Earth, and one camera at the game's own field of view projects them all onto it within the pose bar (`everfrozen-earth-location` in `scripts/src/services/genshinParity/shared/ParityReferenceMap.ts`; `DerivedAssetComponent.Snezhnaya` in `scripts/src/services/genshinAssets/witness/DerivedAssetLandmarkMap.ts`).
- **Its night is blue because its light is.** The zenith, the horizon, the clouds' colours, the haze and the light on the snow are fitted to the wiki's night image of Everfrozen Earth at its solved camera, and the light found on the snow is the night colour of the game's own environment profile for the region (`SNEZHNAYA_SKY`, `packages/genshin-world/src/services/snezhnaya/snezhnayaSky.ts`). The haze is solved from the share of each surface it hides in both images, by the surface's distance and height, so it lies thick in the valley and thins to a third at the city's walls and a fifth at the ridge behind. It is never fitted to the frame's mean colours: the city's lit windows and snowy roofs, not drawn yet, brighten those, and a haze fitted to them hides the city. The other hours are that profile's colours, provisional, as no published frame of the region by day is matched yet.
- **The witness claims the ground and the lofts.** Every other mesh of the export is not drawn from it, one entry a kind: the plants, the effects, the stage planes and the occluders the game hides things by (`packages/genshin-world/src/services/snezhnaya/SnezhnayaPartFamilyMeshRegexMap.ts`; `packages/genshin-world/src/services/snezhnaya/SnezhnayaUndrawnMeshRegexMap.ts`).
- **The flakes in the wiki's Snezhnaya frame may be falling snow.** "File:Snezhnaya.png" shows a few faint flakes; if they are the snowfall `world-snow.mkv` measures the density of, the snow is the falling snow, and if a detail of the sky, it is not.

## Key files

| File                                                                               | Role                                                      |
| :--------------------------------------------------------------------------------- | :-------------------------------------------------------- |
| `packages/genshin-world/src/services/snezhnaya/createKresnikTorchGeometry.ts`      | A Kresnik's Torch as its stone and its flame              |
| `packages/genshin-world/src/services/snezhnaya/snezhnayaSky.ts`                    | Its sky by the hour, its haze and its clouds              |
| `packages/genshin-world/src/services/snezhnaya/SnezhnayaPartFamilyMeshRegexMap.ts` | The game's meshes the ground and the lofts stand in for   |
| `packages/genshin-world/src/services/snezhnaya/SnezhnayaUndrawnMeshRegexMap.ts`    | The rest of the export, claimed as not drawn yet, by kind |

## Notes

- **No torch landmark yet.** Its landmark, with its warm light, is specified in [the Snezhnaya proposal](../../../changes/genshin-snezhnaya/proposal.md)'s "What Changes" item "Each settlement's Kresnik's Torch shows as a warm light", and its geometry is exported but unplaced (`packages/genshin-world/src/services/snezhnaya/createKresnikTorchGeometry.ts`).
- **The clouds overhead are still flat and stepped.** The banks along the horizon are soft and painted ([sky and time](../sky-and-time/design.md)), placed by a seed whose largest stands behind the ridge right of the palace, where the game's does in the wiki's image. The few small clouds above them keep the sky's own stepped noise, where the game's are soft.
- **The torch's colours and light are not set.** Its stone, its flame and the nation's shade colours are not chosen, and the torch's light does not reach the scene, since a point light is not one of the lighting model's shared uniforms (no `PointLight` in `packages/genshin-engine/src` or `packages/genshin-world/src`).

## Sources

- [Snezhnaya](https://genshin-impact.fandom.com/wiki/Snezhnaya), Genshin Impact Wiki: Kresnik's Torch in every settlement, and the nation's factories and capital.

## Open

- [ ] **the flame stands at the height `TORCH_HEIGHT` gives, at the brazier's rim, as the game's torch does** — no source yet: a measure of the game's Kresnik's Torch mesh, which the witness export does not name; its gadget "SceneObj_Area_Zd_Property_Ani_Prop_ZDTorch_01" has no extracted mesh (`{data-root}/genshin-parity/text/ExcelBinOutput/GadgetExcelConfigData.json`, line 345669), so `scripts/src/services/genshinAssets/measure/measureVerticalExtent.ts` needs its export.
- [ ] **The wiki's Snezhnaya image shows a few faint flakes** — no source yet: the "File:Snezhnaya.png" wiki image is not on disk, and no file of that name is under `{cache-root}` or `{data-root}/genshin-parity`; a copy of that image settles it.
- [ ] **The snowfall's density is measured in a clip** — no source yet: `world-snow.mkv` is not in `{data-root}/genshin-parity/captures/`.

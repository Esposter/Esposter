# Region halos

The game lights a city's air with two soft shapes. Its discs, "GlowPro" cards, are a few metres to a few hundred metres across: the small ones are the glow round a lamp or up a wall, and the wide ones are the mist over a street or round the palace. Its rays, "Godray" sheets, slant down from a height through a hall or over a square. A region's record holds where each hangs and the light the game sets for it, and the world draws those of each kind in one mesh.

## How it works

```mermaid
flowchart TD
  T["The game's two tables of what each placement sets over its materials"] --> W["The witness: every halo, in a material holding its own values"]
  W --> KIND["Its kind: a disc or a ray, how it blends, turns and goes out"]
  W --> LIGHT["Its light: colour, strength, share of the fog and fades"]
  RAMP["Its ramp through the day, at midnight"] --> LIGHT
  KIND --> REC["The region's halos record"]
  LIGHT --> REC
  REC --> MESH["One mesh a region, of one quad a disc and two a ray, spread in the shader"]
  HAZE["The world's haze, from the eye to the halo"] --> MESH
```

- **Each disc has a light of its own.** Nearly every disc is drawn in one of a few materials whose saved colour is white, and what it shows is in the game's own tables of what a placement sets (`openspec/specs/genshin/game-data-formats/design.md`, "The open world"). The witness draws such a placement in a material of its own (`applyPlacementValues`), so the fit reads a disc's light as it reads any material's (`toHaloLight`). A lamp's glow is warm there, and the mist beside it may be blue.
- **The material is the game's glow program.** The light falls off from the disc's middle by a curve fitted to the glow texture. It fades over the metres to whatever stands behind it, as the camera comes close, as one that does not turn to the camera is seen edge on, and, for the great disc, past a far distance. A disc may also shrink to nothing as the camera nears it (`createHaloMaterial`).
- **A ray is two sheets that cross along it.** Its material adds an even light and streaks that drift across it, both under a ramp along its length, and fades it out at its sides, its foot and its head (`createBeamLightNode`). The strengths and the tilings are the material's own (`HaloBeam`), and the shapes of the streaks and the ramp are curves fitted to the game's two textures, so neither texture ships. Everything else a ray does, its colour, its fades and its haze, it does as a disc does, but that the camera nears it point by point and not as a whole.
- **Every kind is one draw.** The record groups the halos by how the game's material draws them (`toHaloMaterial`): most add their light, some cover what is behind them, some turn to the camera, and the rays are kinds of their own by their streaks and their ramp. A halo carries its kind's measures on its corners beside its own (`HaloAttribute`), so a region's few hundred lights are one mesh in one material. A light laid already multiplied by its strength covers what is behind it by its alpha, so one that only adds has none, and the two blend alike.
- **The program is built while the world loads.** A kind that was a program of its own held the graphics card for tens of milliseconds as its region arrived. `WorldHalos` keeps the one material for every region and draws a halo of no size in it until the world is shown (`HALO_STAND_IN_GROUPS`), so the first region to arrive builds nothing. A region's rivers and rocks are drawn the same way (`createStandInMesh`, `packages/genshin-world/src/services/world/createStandInMesh.ts`).
- **A disc is hazed on its own way to the eye.** The game passes each disc through its fog by the disc's own share, so a far one glows in the fog's colour and hardly its own. The world lays its haze over the finished frame by what stands behind each pixel, so the disc's own haze is added in its material, and its light is raised by as much as that later pass hides. Both read one computation (`createHazeNodes`).
- **The halos are lit as the lamps are.** They follow the lamps' strength through the day, and a day has none.

## Key files

| File                                                               | Role                                                                     |
| :----------------------------------------------------------------- | :----------------------------------------------------------------------- |
| `scripts/src/services/genshinAssets/fit/createRegionHalosFit.ts`   | A region's halos, from its witness                                       |
| `scripts/src/services/genshinAssets/fit/toHaloLight.ts`            | A disc's light and fades, from its material                              |
| `scripts/src/services/genshinAssets/fit/toHaloMaterial.ts`         | How a kind of disc is drawn                                              |
| `scripts/src/services/genshinAssets/scene/applyPlacementValues.ts` | A placement's own values, held in a material of its own                  |
| `packages/genshin-world/src/components/World/Halos/Index.vue`      | The halos of the regions in reach, and the one material they share       |
| `packages/genshin-engine/src/atmosphere/createHaloGeometry.ts`     | Halos of every kind as one geometry, a quad a disc and two crossed a ray |
| `packages/genshin-engine/src/nodes/createHaloMaterial.ts`          | The one material halos of every kind are drawn in                        |
| `packages/genshin-engine/src/nodes/createBeamLightNode.ts`         | A ray's light, along it and across it                                    |
| `packages/genshin-engine/src/post/createHazeNodes.ts`              | The haze between the eye and a point, for both readers                   |

## Decisions

- **The game's own light for each disc over the colour of the lit parts round it.** The borrowed colour made two wide discs over the palace square warm, which the game sets blue, and they washed the houses under them. No rule over the neighbours can tell the two apart.
- **One mesh for every kind over a mesh a kind.** A mesh a kind is a program a kind, each built on the frame its region is first drawn. What parted them, whether a disc covers or adds, is a blend one material holds once its light is multiplied beforehand.
- **A ramp read at midnight over one run through the day.** The discs are lit only while the lamps are, and the ramps hold one colour through the night.

- **A ray as a kind of halo over a pass of its own.** The post chain's god rays march the sun's shadow, and the city's are sheets the game hangs by hand, lit in colours the sun never has. They share their placement, light, fades and haze with the discs, so only the light along a ray is theirs alone.

## Open

- **Provisional: how bright the game's own light is in our scene** (`HALO_LIGHT_SCALE`). The world's night is lit to the colours the screen shows, and not by the game's own numbers, so a light taken from the game needs a scale. It is the best over the palace's and the city's references together. A night lit by the game's numbers would need none.
- **The halos follow the lamps' hours, which the glow program does not state.** It has no term for the hour but a disc's ramp, and neither does the ray's. Whether the game hides the discs by day is unchecked against a daytime reference.

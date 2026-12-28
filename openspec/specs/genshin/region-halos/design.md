# Region halos

The game lights a city's air with soft discs, "GlowPro" cards a few metres to a few hundred metres across. The small ones are the glow round a lamp or up a wall, and the wide ones are the mist over a street or round the palace. A region's record holds where each hangs, and the world draws those of each material in one mesh.

## How it works

```mermaid
flowchart TD
  W["The witness: every disc the game places"] --> KIND["Its material: how it blends, turns and fades"]
  KIND --> REC
  W --> WIDE{"Is it wider than a lamp's light?"}
  WIDE -->|"yes"| MIST["Lit air, with no colour of its own"]
  WIDE -->|"no"| LAMP["The colour of the lit parts it reaches"]
  L["The region's lofts, from the same run or as published"] --> LAMP
  MIST --> REC["The region's halos record"]
  LAMP --> REC
  REC --> MESH["One mesh a material, of one quad a disc, spread in the shader"]
  HAZE["The world's haze, from the eye to the disc"] --> MESH
```

- **The material is the game's glow shader.** The light falls off from the disc's middle by a curve fitted to the glow texture. It fades over the metres to whatever stands behind it, as the camera comes close, and, for a disc that does not face the camera, as it is seen edge on (`createHaloMaterial`).
- **Each material states how its discs are drawn.** The record holds a group of discs for each material with what that states (`toHaloMaterial`): most add their light, some cover what is behind them, and one that does not turn to the camera shows its front alone. The great disc over the palace is seen only between two distances, so it lights the sky behind the palace from the square and not from outside the walls.
- **Lit air is seen from outside it.** The palace's reference stands within three wide discs and shows none of their light, over the open sky or over the walls behind them, and shows the whole of the great one it stands just outside. So a disc of lit air holds its radius and comes into sight past it.
- **A disc is hazed on its own way to the eye.** The game passes each disc through its fog, so a far one glows in the fog's colour and hardly its own. The world lays its haze over the finished frame by what stands behind each pixel, so the disc's own haze is added in its material, and its light is raised by as much as that later pass hides. Both read one computation (`createHazeNodes`).
- **The halos are lit as the lamps are.** They follow the lamps' strength through the day, and a day has none.

## Key files

| File                                                             | Role                                                   |
| :--------------------------------------------------------------- | :----------------------------------------------------- |
| `scripts/src/services/genshinAssets/fit/createRegionHalosFit.ts` | A region's halos, from its witness                     |
| `scripts/src/services/genshinAssets/fit/computeHaloColor.ts`     | A halo's colour, from the lit parts it reaches         |
| `packages/genshin-world/src/components/World/Halos/Index.vue`    | A region's halos, drawn while it is in reach           |
| `scripts/src/services/genshinAssets/fit/toHaloMaterial.ts`       | How a glow material draws its discs                    |
| `packages/genshin-engine/src/atmosphere/createHaloGeometry.ts`   | The halos of one kind as one geometry of a quad each   |
| `packages/genshin-engine/src/nodes/createHaloMaterial.ts`        | The material the halos of one kind are drawn in        |
| `packages/genshin-engine/src/post/createHazeNodes.ts`            | The haze between the eye and a point, for both readers |

## Decisions

- **The colour of the lit parts round it over a guess for each disc.** The game holds each disc's colour in "SceneMpbVariantConfig" tables keyed by its placement. No block of the install holds the city's rows, under that name or as binary data naming the placements, so the colours are read from what the game lights there instead: the windows and lamps already fitted.
- **The lofts of the same run over the published ones.** A run publishes only once every fit has run, so the halos fit runs after the lofts fit and takes the lofts it is handed (`runFits`). A run of the halos alone reads the published lofts.
- **One mesh of quads a material over an instanced one, or one mesh for all.** A region has a few hundred discs of a handful of materials. Discs that cover and discs that add cannot share a draw, and what a material states is then a constant of its shader rather than an attribute of every corner.
- **The great disc in the haze's colour over its own day ramp.** Its material holds a ramp of colours through the day. Solved over the open sky of the palace's reference, its light is all but wholly the haze's, at the strength its material states, so the ramp is not read.

## Open

- **Provisional: three values are set by eye against Everfrozen Earth's reference.** They stand for each disc's own strength, which is in the unread tables: how wide a lamp's halo may be, the radius past which one is fainter (`HALO_STRENGTH_RADIUS`, where a stronger one warms the theatre's walls and moves the score by nothing), and how strongly lit air glows (`HALO_MIST_STRENGTH`).
- **Provisional: how far past its edge lit air comes into sight** (`HALO_MIST_FADE`). The palace's reference gives only that a camera well inside a disc sees none of it and one just outside sees it whole.
- **The god rays are not drawn.** The city's sixteen are placed beside the discs, by a shader of their own.
- **The mist is lit by night alone.** Whether the game keeps it by day is unchecked against a daytime reference.

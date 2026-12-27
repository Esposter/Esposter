# Region halos

The game lights a city's air with soft discs, "GlowPro" cards a few metres to a few hundred metres across. The small ones are the glow round a lamp or up a wall, and the wide ones are the mist over a street or round the palace. A region's record holds where each hangs, and the world draws them all in one mesh.

## How it works

```mermaid
flowchart TD
  W["The witness: every disc the game places"] --> FAR{"Does its material hide it past a distance?"}
  FAR -->|"yes"| OUT["Left out"]
  FAR -->|"no"| WIDE{"Is it wider than a lamp's light?"}
  WIDE -->|"yes"| MIST["Lit air, with no colour of its own"]
  WIDE -->|"no"| LAMP["The colour of the lit parts it reaches"]
  L["The region's lofts, from the same run or as published"] --> LAMP
  MIST --> REC["The region's halos record"]
  LAMP --> REC
  REC --> MESH["One quad a disc, spread in the shader"]
  HAZE["The world's haze, from the eye to the disc"] --> MESH
```

- **The material is the game's glow shader.** The light falls off from the disc's middle by a curve fitted to the glow texture. It fades over the metres to whatever stands behind it, as the camera comes close, and, for a disc that does not face the camera, as it is seen edge on (`createHaloMaterial`).
- **A disc is hazed on its own way to the eye.** The game passes each disc through its fog, so a far one glows in the fog's colour and hardly its own. The world lays its haze over the finished frame by what stands behind each pixel, so the disc's own haze is added in its material, and its light is raised by as much as that later pass hides. Both read one computation (`createHazeNodes`).
- **The halos are lit as the lamps are.** They follow the lamps' strength through the day, and a day has none.

## Key files

| File                                                             | Role                                                   |
| :--------------------------------------------------------------- | :----------------------------------------------------- |
| `scripts/src/services/genshinAssets/fit/createRegionHalosFit.ts` | A region's halos, from its witness                     |
| `scripts/src/services/genshinAssets/fit/computeHaloColor.ts`     | A halo's colour, from the lit parts it reaches         |
| `packages/genshin-world/src/components/World/Halos/Index.vue`    | A region's halos, drawn while it is in reach           |
| `packages/genshin-engine/src/atmosphere/createHaloGeometry.ts`   | Halos as one geometry of a quad each                   |
| `packages/genshin-engine/src/nodes/createHaloMaterial.ts`        | The one material every halo is drawn in                |
| `packages/genshin-engine/src/post/createHazeNodes.ts`            | The haze between the eye and a point, for both readers |

## Decisions

- **The colour of the lit parts round it over a guess for each disc.** The game holds each disc's colour in "SceneMpbVariantConfig" tables keyed by its placement. No block of the install holds the city's rows, under that name or as binary data naming the placements, so the colours are read from what the game lights there instead: the windows and lamps already fitted.
- **The lofts of the same run over the published ones.** A run publishes only once every fit has run, so the halos fit runs after the lofts fit and takes the lofts it is handed (`runFits`). A run of the halos alone reads the published lofts.
- **One mesh of quads over an instanced one.** A region has a few hundred discs, and a corner's own attributes let the shader turn one to the camera and leave the next as it is placed, in one draw.

## Open

- **Provisional: three values are set by eye against Everfrozen Earth's reference.** They are how wide a lamp's halo may be, the radius past which one is fainter (`HALO_STRENGTH_RADIUS`, where a stronger one warms the theatre's walls and moves the score by nothing), and how strongly lit air glows (`HALO_MIST_STRENGTH`). The game's own are in the unread tables.
- **The great disc over the palace is not drawn.** Its material shows it only from the city's streets, between two distances, in a colour that changes through the day.
- **The god rays are not drawn.** The city's sixteen are placed beside the discs, by a shader of their own.
- **The mist is lit by night alone.** Whether the game keeps it by day is unchecked against a daytime reference.

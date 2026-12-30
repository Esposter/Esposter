# Region lamps

The game stands lights of its own through a city: over a street's lamp posts, inside a porch, up a tower's foot, behind a window. Each holds a colour, a reach, a cone, the planes it stops at, and curves for the hour and for how far off the camera is. A region's lamps record holds every one of them, and every surface of the world is lit by those that reach it.

## How it works

```mermaid
flowchart TD
  STREAM["The region's streams"] -->|"a record with no place is a whole layer"| LAYER["Each layer's file, found by its path's hash"]
  LAYER --> LIGHT["Its lights, their scripts, and the pictures and tables they point at"]
  LIGHT --> LAMP["A lamp each: colour, cone, edges, falloff, hours, distances"]
  LAMP --> REC["The region's lamps record"]
  REC -->|"as the region comes in reach"| CELLS["Which lamps light each cube of space"]
  REC -->|"as the minute turns or the eye moves"| STRENGTH["How strongly each shines now"]
  CELLS --> SURFACE["A surface sums the lamps its own cube lists"]
  STRENGTH --> SURFACE
```

- **The lights stand in layers of their own.** A stream holds a record for each layer of a scene it loads whole, which carries no position (`readStreamLayerFiles`). A layer's file holds its lights where they stand, under one root whose name says what it is for: the setting it is drawn at, and whether it belongs to a festival. `lamps` and `extract` write those that hold lights beside the region's streams (`exportWorldLamps`), and the fit turns each into the engine's `Lamp` (`toLayerLamps`).
- **A surface reads its own cube's lamps and no others.** `listLampCells` lists the lamps by cubes of `LAMP_CELL_SIZE` metres, each lamp in the cubes its reach and its cone touch (`checkIsCellLit`). The list and the lamps are two textures every toon material reads by where it stands (`createLampLightNode`), so thousands of lamps cost a pixel only the few that reach it. They are listed once, as the region arrives, through the [arrival queue](../load-budget/design.md): the cubes over as many frames as their listing takes, since it stops at each frame's deadline and goes on the next, then the textures on a frame of their own, and every material handed them on the one after. The record is read and checked in a worker of its own, as the region's other large records are.
- **Each lamp is summed as the game's deferred pass sums it.** Its light falls by its falloff over the square of the way to its reach, runs straight from whole to none across its cone's fade, and eases out at each of its edges. It lights a face by how far that is turned to it, wrapped round as far as the lamp wraps, and glints off it. However strong a lamp's shine, its glint takes no more than the whole of its light.
- **A lamp's strength is written, not shaded.** `useLamps` writes each lamp's light for the minute of the day and the eye's distance (`writeLampLights`), once the minute turns or the eye has moved `LAMP_REDRAW_DISTANCE`. Most lamps burn all night, some fill the day, and one made to be seen from afar goes out as the camera comes near.
- **No picture of the game's ships.** Many lights are thrown through a picture, of a window's bars or a lantern's ribs. A flat one becomes the plain cone and the tint nearest it (`foldLampCookie`), and a cube's becomes its mean light.
- **A region is lit by one entry.** `createRegionLampsFit` in the region's fits publishes its record, and the world reads it where the lock holds one. The fit checks the record by the schema the world reads it with, since a refused record would leave the whole region unread.

## Key files

| File                                                               | Role                                                            |
| :----------------------------------------------------------------- | :-------------------------------------------------------------- |
| `scripts/src/services/genshinAssets/world/readStreamLayerFiles.ts` | The files of the layers a region's streams load                 |
| `scripts/src/services/genshinAssets/lamps/exportWorldLamps.ts`     | The lit layers, with their pictures and tables reduced          |
| `scripts/src/services/genshinAssets/lamps/toLayerLamps.ts`         | A layer's lights as lamps                                       |
| `scripts/src/services/genshinAssets/lamps/parseLampLight.ts`       | A light's own record                                            |
| `scripts/src/services/genshinAssets/fit/createRegionLampsFit.ts`   | The region's lamps record                                       |
| `packages/genshin-world/src/models/world/LampsRecord.ts`           | The record's schema                                             |
| `packages/genshin-world/src/workers/regionRecord.worker.ts`        | The record read and checked off the page's thread               |
| `packages/genshin-world/src/composables/useLamps.ts`               | The lamps of the regions in reach, and how strongly each shines |
| `packages/genshin-engine/src/lamps/listLampCells.ts`               | Which lamps light each cube, listed a step at a time            |
| `packages/genshin-engine/src/lamps/computeLampCells.ts`            | The same list made whole at once, as for no lamps at all        |
| `packages/genshin-engine/src/lamps/createLampTexture.ts`           | The lamps as the texture a material reads                       |
| `packages/genshin-engine/src/nodes/createLampLightNode.ts`         | The light the lamps throw off a surface                         |

## Decisions

- **The game's own lights over lamps guessed from the lofts that glow.** The guess lit every glowing window and lantern alike, and left the palace dark, whose walls are lit by lights that stand in no lantern.
- **A list by cubes over a grid of summed light.** A grid holds no direction, so it lights a wall's back as its face, and it cannot hold an edge or a cone finer than its cells.
- **Every toon material lit by the lamps over the lofts alone.** A street's snow, its trees and whoever walks it stand in the same light as its walls.
- **A light's strength multiplies its colour's light, and not its colour as shown.** Taking the product to linear light made a strength of six throw ten times what the game does. Zapolyarny Palace's picture settled it, over every lamp in view.

## Open

- **Provisional: the falloff of a lamp with no table of its own** (`getLampFalloff`). The game reads it from a row of a table no file holds. Ours is the one Unity gives a light, and of the curves tried against Zapolyarny Palace's picture none served better.
- **Provisional: how smooth each surface is under a glint** (`LAMP_GLINT_ROUGHNESS`). The game reads it from the surface's own texture, and ours is one stone's for all.
- **No lamp casts a shadow.** The game bakes one for about an eighth of the region's lamps, nearly all spots and among the strongest, and ours pass through a wall that stands in their way. The baked maps are the game's own pictures, so ours are to be drawn from the lofts ([Snezhnaya](../../../changes/genshin-snezhnaya/tasks.md), task 3.35).
- **A lamp's colour by the hour is not read.** An indoor light may hold a script that turns its colour through the day, and a few lights hold a colour temperature.
- **Only Snezhnaya has a record.** Another region needs its streams' export, its `lamps` export and one entry in `DerivedAssetFitMap`.

# Region lofts

A region drawn this way has no building kit. The game places each of its buildings, streets, viaducts, lamps, furnishings, trees, rocks and cliffs as one of a few hundred meshes, and each mesh is fitted once as a handful of lofts and stood at every place the game stands it. [Snezhnaya](../snezhnaya/design.md) is the first region drawn so; the others keep the kits of [region buildings](../region-buildings/design.md).

## How it works

```mermaid
flowchart TD
  WI["The region's witness: each placement, its mesh and materials"] --> FA{"A built, a tree's or a rock mesh?"}
  FA -->|"no"| LEFT["Left to the plants, the ground or the undrawn kinds"]
  FA -->|"a tree's leaves"| CROWN["One crown, a slice of its height at a time"]
  CROWN --> REC
  FA -->|"yes, and solid"| PIECE["The mesh split into the pieces its triangles join into"]
  PIECE --> TRY["One loft tried in each frame, its faces off the mesh dropped"]
  TRY --> OK{"Lies on the piece, both ways?"}
  OK -->|"no"| HALVE["The piece halved across its longest axis"]
  HALVE --> TRY
  OK -->|"yes"| COL["Painted by the piece's own texels: its colour, its colour looking up, its light"]
  COL --> REC["regions/&lt;region&gt;/lofts: each mesh's lofts and every place it stands"]
  REC -->|"read as the region comes within reach"| MESH["One batched mesh of the parts, one of those that glow and one of those that shine"]
  MESH -->|"each glowing part is a lamp"| GRID["The lamps' light, in cells round them"]
  GRID -->|"lights, at night,"| MESH
  REC --> COLL["The collider's placed copies"]
```

- **A loft is one outline over a few rectangles.** A loft holds a convex outline in the unit square, and rings that each stretch it over a rectangle at a height along the loft's axis, so a box, a prism, a tapering shaft, a dome and a sheet are all the one shape (`packages/genshin-engine/src/models/kits/architecture/Loft.ts`). It is drawn flat-lit, each face with its own normal (`computeLoftSurface`).
- **Only the faces on the game's surface are drawn.** A loft is closed where the game's piece is open, so a face is kept only where most of it lies on the piece and looks the way the piece does. That leaves an arch open, and draws a wall seen from one side with one side (`selectCoveredFaces`).
- **Distances are exact.** The two surfaces are compared both ways by each sampled point's distance to the other surface's nearest triangle, not to its nearest sample, since a wall fifty metres long is sampled too sparsely for that (`createSurfaceDistance`).
- **A piece one loft cannot hold is halved.** Where too many points lie off the piece, it is halved across its longest axis and each half is fitted again, and the halves are kept only where they bring its distance, or the share of its points left off, well under the whole's. Surface no half could be fitted to counts as wholly missed, so a piece is never improved by losing part of it (`fitMeshLofts`). The settings are constants beside each other, `LOFT_MIN_TOLERANCE` first, and trade the triangles drawn against the match.
- **What no loft shows is fitted again.** A sheet its one loft serves no better in halves would keep the holes that loft leaves, so the faces that would be a hole to one looking at them from outside are gathered into pieces and fitted once more, up to `LOFT_COVER_ROUNDS` times, until no more than `LOFT_MAX_MISS_SHARE` of the surface is bare. A face is shown where a ray down its normal meets a loft facing the viewer within the tolerance (`createSurfaceCover`), and not where a loft is merely near: a roof's rib stands beside its panels, and the back of a sheet lies on its front, yet neither hides the hole. They are held to the component's own tolerance, since the finer one of a small piece would double the lofts drawn.
- **The ledges sculpted over the terrain are lofts too.** The game lays meshes of their own, "TerrainMesh", over its tiles wherever the ground is a ledge, a plateau or a cave's roof, and the palace stands on them. Each is painted by the terrain's layers (`createTerrainPaintReader`). They are not folded into the ground's heights, because a good share of what stands there stands under them: a height for each place would fill the station's tunnels and the caves.
- **The colour is what the material's shader draws.** Each loft is painted from its piece's points (`fitLoftPaint`), each read as the program the game compiles for its material computes it: a building's by `createMaterialPaintReader`, a cliff's, a rock's or a tree's snow by `createStonePaintReader`, a leaf's by `createLeafPaintReader`, and a ledge's by `createTerrainPaintReader`. A region drawn so needs no palette. The shaders are described in [game data formats](../game-data-formats/design.md).
- **A loft's paint may run up its axis.** Where its points' colours, or the light they give off, change from its foot to its head by more than `LOFT_MIN_TREND`, a loft holds two paints, one at each end, read off the line nearest its points (`fitAxisTrend`), and is drawn passing evenly from the one to the other. A crystal's arm is cyan at its heart and violet at its tip, which one mean colour would grey.
- **A building's paint is held to the game's far models.** A placement can set colours of its own over its prefab's materials, which the witness reads (`readPlacementValues`), yet few parts carry any. The game bakes many more in colours no material of theirs holds, into the one mesh it draws each district as from afar. `readFarTints` `scripts/src/services/genshinAssets/farModels/readFarTints.ts` compares each part, where it stands, with that mesh: for each tile of paint, a material and a quadrant of its sheet, the middle baked colour over the middle colour the material paints is the tile's tint on that part. A tile whose points are baked in different colours is two surfaces and is not read, and neither is a point under snow. The tint lies under the snow, and the glow takes none. This is what draws the station's fan blades and the palace's trim as dark as the game does.
- **Snow is a second colour.** A loft holds the colour of its faces that look up apart from the rest, so a roof is white over a bare wall. How far the snow covers a point is the shaders' own height blend (`createHeightBlend`), under the mask that lets it lie on what looks up (`createCoverMaskReader`). A material can lay two such layers over its surface, each under properties named one ending apart, and each is drawn where the material's keyword for it stands (`getCoverLayers`, `createCoverReader`).
- **A tree is its trunk and one loft for its leaves.** The trunk is fitted like a building. The leaves are cards cut by their texture, which no loft can lie on, so `fitCrownLoft` reads the crown off points of the cards the texture leaves, a slice of its height at a time. A conifer's slices are tiers, each drawn in under the next one's skirt, and any other crown runs smoothly through them. Its colour is the mean of the outer leaves', the ones seen. A crown is passable: it is drawn, and stops neither the body nor the camera (`isPassable`).
- **A window or a lamp is a loft that glows.** The faces the game's mask lights are fitted as pieces of their own, each with the light it gives off: a lamp's emission, tinted by its own paint and showing only as its vertices are painted for it, or a window's room, the mean colour of its picture in its midnight tint and under its own light. A room whose picture its material does not name is taken for white. The game also fades a room's light as the camera leaves it, over a hundred metres or so, and ours does not. The world draws them in a second mesh whose material adds that light as the stars come out (`LightUniforms.lampStrength`).
- **A crystal shines by its own shader.** The game draws its crystals, its blocks of ice and its lamps' glass with a light of their own at every hour, by a family of programs that share their terms. A material draws a term only under that term's keyword: the ice under its surface (`createIceReader`), the glow its rim passes into as it is seen from the side, and an emission where its surface's mask says ([the equations](#the-crystals-light)). `createShineReader` reads whichever a material names, so the great star over Snezhnograd's square, a block of ice and a lamp's glass are one reader. Each loft holds its faces' light (`LoftShine`), and the world draws those lofts in a third mesh whose material turns the light toward the rim as the eye moves (`createShineNode`), and adds a lamp's own light at night over it, since a lamp's glass has both. A crystal is brightest along the thin faces between its facets, so every face of one is covered by a loft, however small, where a wall leaves its least trim out.
- **A mesh that is light alone is no shape.** Some meshes are drawn only by materials that add to what stands behind them, such as the shimmer round the great star and a candle's flame (`checkIsLightMaterial`). Drawn as lofts they would stand as solid stone over what they light, so they are left out.
- **Lamps light the city round them.** Each glowing part is one lamp at every place it stands (`toLamps`). `computeLampGrid` sums their light into a coarse grid as a region comes in reach, falling with the square of the distance to none at `LAMP_REACH`, and the lofts' material reads the grid by where each face stands, so a thousand lamps cost a frame one texture read. The share of it a wall takes, `LAMP_LIGHT_SHARE`, is provisional.
- **One mesh, one material, one program.** `createPlacedMesh` puts every shape and every placement in one batched mesh. Each placement is culled on its own for the camera and for each of the sun's cascades, and the copies of one shape in view are one instanced draw.
- **A copy's collision is its shape's.** The collider keeps one hierarchy for each shape, built when a query first reaches a copy of it, and tests the shape's triangles where the copy places them, so a turned, scaled or mirrored copy is met where it is drawn (`syncPlacedGeometries` in `packages/genshin-engine/src/collision/createLandmarkCollider.ts`).
- **Lofts carry no outline.** The game outlines its characters and not its buildings.

### The crystal's light

For a point of a crystal with painted colour C and main colour M, read off the programs the materials compile to:

```
ice      =  mask.green × layer 1  +  mask.blue × layer 2                      two layers drifting over it
         or IceStrength × mask[IceChannel] × (shallow + deep)                 two layers lying under it
layer k  =  LayerColor k × mix(DarkTint k, LightTint k, saturate(TintScale k × texture k))
shallow  =  mix(DarkColor, Color, texture[ShallowChannel])                    deep likewise, where it is drawn
rim      =  saturate(1 − N·V) ^ RimPower × mask[RimChannel] × mix(1, vertexColour · RimVertexMask, RimVertexShare)
light    =  mix(ice, RimColor × RimStrength, rim)
         +  surfaceMask.alpha × Emission × EmissionStrength
shown    =  light × vertexColour[EmissionChannel] × mix(1, C, PaintShare) × M
seen     =  C × mix(1, luminance(min(cube, CubeMaxLight)), mask[CubeChannel])   ice seen through a cube map
```

A channel is counted from one, and a channel of 0 is no mask at all. By its blend, the ice that lies under a crystal is instead drawn into C or added to it, and gives off nothing. A lamp's glass has the rim alone, tinted by no paint.

| Term                      | Fidelity                                                                                                                   |
| :------------------------ | :------------------------------------------------------------------------------------------------------------------------- |
| The layers and their mask | Exact in form; each layer is taken at its texture's mean, since it drifts over the crystal or shifts under it with the eye |
| The rim's glow            | Exact in form, its power, colours and masks the material's                                                                 |
| The emission              | Exact in form                                                                                                              |
| The cube seen through it  | One share for every way it is looked through (`computeCubeLight`), where the game bends the eye's ray through the surface  |
| The share of each loft    | Provisional: the line up its axis nearest its points, where the game draws each point apart                                |

Evaluated at each of the star's points in Zapolyarny Palace's picture, it follows the game's brightness through every angle and every value of the mask. What it lacks there, in blue most, is the city's ambient light, which falls on the star as on any wall.

## Key files

| File                                                                  | Role                                                                |
| :-------------------------------------------------------------------- | :------------------------------------------------------------------ |
| `scripts/src/services/genshinAssets/fit/createRegionLoftsFit.ts`      | A region's fit: every mesh drawn as lofts, and each place it stands |
| `scripts/src/services/genshinAssets/fit/checkIsLoftMesh.ts`           | Which of the game's meshes are drawn as lofts                       |
| `scripts/src/services/genshinAssets/fit/fitMeshLofts.ts`              | One mesh as its lofts, piece by piece                               |
| `scripts/src/services/genshinAssets/fit/fitCrownLoft.ts`              | A tree's leaves as one loft                                         |
| `scripts/src/services/genshinAssets/fit/fitLoft.ts`                   | One piece as one loft along a frame's axis                          |
| `scripts/src/services/genshinAssets/fit/createMaterialPaintReader.ts` | What a building's material draws and gives off at a point           |
| `scripts/src/services/genshinAssets/farModels/readFarTints.ts`        | The tints the game's far models give a region's parts               |
| `scripts/src/services/genshinAssets/farModels/exportFarModels.ts`     | The far models exported beside a region's streams                   |
| `scripts/src/services/genshinAssets/fit/createStonePaintReader.ts`    | What a stone's material draws at a point                            |
| `scripts/src/services/genshinAssets/fit/createLeafPaintReader.ts`     | What a leaf's material draws at a point                             |
| `scripts/src/services/genshinAssets/fit/readLeafPalette.ts`           | A species' colours out of the game's table of them                  |
| `scripts/src/services/genshinAssets/fit/createTerrainPaintReader.ts`  | What a sculpted ledge's material draws at a point                   |
| `scripts/src/services/genshinAssets/fit/createHeightBlend.ts`         | How two layers meet along their heights                             |
| `scripts/src/services/genshinAssets/fit/createCoverMaskReader.ts`     | Where a material lets its snow lie                                  |
| `packages/genshin-engine/src/kits/architecture/computeLoftSurface.ts` | Lofts as a flat-lit surface                                         |
| `packages/genshin-engine/src/lamps/computeLampGrid.ts`                | The lamps' light in cells round them                                |
| `packages/genshin-engine/src/renderer/createPlacedMesh.ts`            | Every placement in one batched mesh                                 |
| `packages/genshin-world/src/services/world/toPlacedLofts.ts`          | A record as its shapes and their places                             |
| `scripts/src/services/genshinAssets/fit/createShineReader.ts`         | The light a crystal or a lamp's glass gives off at a point of it    |
| `scripts/src/services/genshinAssets/fit/createIceReader.ts`           | The ice under a crystal's surface                                   |
| `scripts/src/services/genshinAssets/fit/computeCubeLight.ts`          | How much of its paint ice shows through its cube map                |
| `scripts/src/services/genshinAssets/fit/fitLoftPaint.ts`              | A loft's paint, or its two where it changes up its axis             |
| `scripts/src/services/genshinAssets/fit/getCoverLayers.ts`            | The layers a material lays over its own surface                     |
| `scripts/src/services/genshinAssets/fit/createCoverReader.ts`         | One such layer laid over what is under it                           |
| `packages/genshin-engine/src/nodes/createShineNode.ts`                | A shining loft's light, turning to its rim's                        |
| `packages/genshin-world/src/services/world/createPartMaterials.ts`    | A region's materials, one for each light a part gives off           |
| `packages/genshin-world/src/services/world/toLamps.ts`                | The glowing parts as lamps                                          |
| `packages/genshin-world/src/components/World/Lofts/Index.vue`         | The regions in reach, drawn, lit and collided with                  |

## Decisions

- **Fitted lofts, not the game's meshes.** The game's own meshes were rejected, since nothing taken from the game ships ([derived assets](../derived-assets/design.md)). A loft holds the measures our kit takes and no vertex of the part.
- **Lofts over boxes for rocks too.** The other regions' rocks are hulls of one-metre boxes. One loft lies nearer a cliff than its boxes do, in about a hundred triangles, so a region with a lofts record has no rocks record.
- **One pattern for what lofts stand for.** `LOFT_MESH_REGEX` `packages/genshin-world/src/services/constants.ts` names the game's families of meshes, and both the fit and the world's claim on the game's scene read it, so neither can draw or claim a kind the other does not.
- **One loft a crown over a bough at a time.** A city's wood is a thousand trees, and boughs fitted singly would draw as many triangles as the city. A species drawn with its own leaves is the [trees'](../trees/design.md) work.
- **One batched mesh over an instanced mesh for each part.** Hundreds of instanced meshes would each need a material and a program of their own under the engine's culling.
- **A record's own page over the kits' page.** A kit is generated from options and a loft is fitted, and a region has one or the other.

- **A grid of light over a light for each lamp.** A city has more lamps than a forward renderer can draw lights for, and none of them moves. The grid holds no shadow, so a lamp's light passes a thin wall.

## Notes

- **A part no far model shows keeps its material's paint.** A tile of a sheet passes its tint on only where at least three parts wear it and agree, so a lone part the game recolours, and no far model holds, is still drawn as its texture.
- **No lamp prefab of the capital is in its streams.** Its walls are lit at night by its windows and the lamps the lofts hold, and stand short of the reference's red.
- **A crystal's cube is seen alike from every side.** The game's three cubes are near white but for a few soft lamps, and its ice passes no more than a set light, so the share of a cube a ray meets hardly moves with the eye, and one share stands for them all. A crystal's layers also fade with a distance of hundreds of metres, and ours do not.
- **The ice's own light is not drawn.** The stone shader lets thin ice glow faintly in its hollows, and gives snow a glitter, and neither is read.
- **A cliff is drawn as from afar.** The stone shader fades its layers with distance, and a loft holds one colour, so it takes the colours past the fade.
- **The great star's shimmer is not drawn.** The shell of light round it, its sparks and its slow float are left out, and so are the pale caps at its arms' tips, which are under the least area a mesh's trim is fitted at.
- **A few roots are not drawn.** The "Stem" meshes are painted by the stone shader with settings of their own, or by an effect's, and neither is read.
- **Every lamp is lit by the hour.** The game lights some of them by day too, or lets them breathe, by the material's "EMISSION_TYPE".

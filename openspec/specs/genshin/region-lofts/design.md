# Region lofts

A region drawn this way has no building kit. The game places each of its buildings, streets, viaducts, lamps, furnishings, rocks and cliffs as one of a few hundred meshes, and each mesh is fitted once as a handful of lofts and stood at every place the game stands it. [Snezhnaya](../snezhnaya/design.md) is the first region drawn so; the others keep the kits of [region buildings](../region-buildings/design.md).

## How it works

```mermaid
flowchart TD
  WI["The region's witness: each placement, its mesh and materials"] --> FA{"A built or a rock mesh?"}
  FA -->|"no"| LEFT["Left to the plants, the ground or the undrawn kinds"]
  FA -->|"yes"| PIECE["The mesh split into the pieces its triangles join into"]
  PIECE --> TRY["One loft tried in each frame, its faces off the mesh dropped"]
  TRY --> OK{"Lies on the piece, both ways?"}
  OK -->|"no"| HALVE["The piece halved across its longest axis"]
  HALVE --> TRY
  OK -->|"yes"| COL["Coloured by the piece's own texels"]
  COL --> REC["regions/&lt;region&gt;/lofts: each mesh's lofts and every place it stands"]
  REC -->|"read as the region comes within reach"| MESH["One batched mesh under one material"]
  REC --> COLL["The collider's placed copies"]
```

- **A loft is one outline over a few rectangles.** A loft holds a convex outline in the unit square, and rings that each stretch it over a rectangle at a height along the loft's axis, so a box, a prism, a tapering shaft, a dome and a sheet are all the one shape (`packages/genshin-engine/src/models/kits/architecture/Loft.ts`). It is drawn flat-lit, each face with its own normal (`computeLoftSurface`).
- **Only the faces on the game's surface are drawn.** A loft is closed where the game's piece is open, so a face is kept only where most of it lies on the piece and looks the way the piece does. That leaves an arch open, and draws a wall seen from one side with one side (`selectCoveredFaces`).
- **Distances are exact.** The two surfaces are compared both ways by each sampled point's distance to the other surface's nearest triangle, not to its nearest sample, since a wall fifty metres long is sampled too sparsely for that (`createSurfaceDistance`).
- **A piece one loft cannot hold is halved.** Where too many points lie off the piece, it is halved across its longest axis and each half is fitted again, and the halves are kept only where they bring the distance well under the whole's (`fitMeshLofts`). The settings are constants beside each other, `LOFT_MIN_TOLERANCE` first, and trade the triangles drawn against the match.
- **The colour is the game's texture under its material's tint.** Each loft takes the mean of its piece's texels, each read as its material's shader reads it (`createMaterialColourReader`), so a region drawn so needs no palette.
- **One mesh, one material, one program.** `createPlacedMesh` puts every shape and every placement in one batched mesh. Each placement is culled on its own for the camera and for each of the sun's cascades, and the copies of one shape in view are one instanced draw.
- **A copy's collision is its shape's.** The collider keeps one hierarchy for each shape, built when a query first reaches a copy of it, and tests the shape's triangles where the copy places them, so a turned, scaled or mirrored copy is met where it is drawn (`syncPlacedGeometries` in `packages/genshin-engine/src/collision/createLandmarkCollider.ts`).
- **Lofts carry no outline.** The game outlines its characters and not its buildings.

## Key files

| File                                                                  | Role                                                               |
| :-------------------------------------------------------------------- | :----------------------------------------------------------------- |
| `scripts/src/services/genshinAssets/fit/createRegionLoftsFit.ts`      | A region's fit: every built or rock mesh, and each place it stands |
| `scripts/src/services/genshinAssets/fit/checkIsLoftMesh.ts`           | Which of the game's meshes are drawn as lofts                      |
| `scripts/src/services/genshinAssets/fit/fitMeshLofts.ts`              | One mesh as its lofts, piece by piece                              |
| `scripts/src/services/genshinAssets/fit/fitLoft.ts`                   | One piece as one loft along a frame's axis                         |
| `packages/genshin-engine/src/kits/architecture/computeLoftSurface.ts` | Lofts as a flat-lit surface                                        |
| `packages/genshin-engine/src/renderer/createPlacedMesh.ts`            | Every placement in one batched mesh                                |
| `packages/genshin-world/src/services/world/toPlacedLofts.ts`          | A record as its shapes and their places                            |
| `packages/genshin-world/src/components/World/Lofts/Index.vue`         | The regions in reach, drawn and collided with                      |

## Decisions

- **Fitted lofts, not the game's meshes.** The game's own meshes were rejected, since nothing taken from the game ships ([derived assets](../derived-assets/design.md)). A loft holds the measures our kit takes and no vertex of the part.
- **Lofts over boxes for rocks too.** The other regions' rocks are hulls of one-metre boxes. One loft lies nearer a cliff than its boxes do, in about a hundred triangles, so a region with a lofts record has no rocks record.
- **One batched mesh over an instanced mesh for each part.** Hundreds of instanced meshes would each need a material and a program of their own under the engine's culling.
- **A record's own page over the kits' page.** A kit is generated from options and a loft is fitted, and a region has one or the other.

## Notes

- **A part's top can be missing.** Two of the station's turrets stand without their domes, which the export holds no mesh for at those places.
- **Snow is not drawn on the parts.** The game blends snow over a building's texture by its vertex colours, which the mesh exports do not carry.

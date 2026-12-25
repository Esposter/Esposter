# Ground paint

Genshin's terrain is painted in layers: its tiles hold a weight per layer at every texel, and its shader is taken to blend each layer's texture by them (the blend is open, see Open), so a meadow turns to bare earth on its banks and to rock on its cliffs. The ground here is painted the same way, by layers and their weights `packages/genshin-engine/src/terrain/createGroundLayerWeights.ts`. Where the layers lie is a field of their shares fitted from the layer each of the tiles' cells is painted in, and each layer is a pair of colours rather than a texture `scripts/src/services/genshinAssets/fit/fitGroundLayerField.ts`, `packages/genshin-engine/src/terrain/createGroundPaintColor.ts`.

## How it works

```mermaid
flowchart TD
  BM["The terrain tiles' cells, each in one splat layer"] --> FIT["fitGroundLayerField: each layer's share at each node of a GROUND_LAYER_CELL_SIZE grid"]
  FIT --> F["windrise/ground-layers and each region's ground-paint, published to the game data"]
  V["A vertex: its height, slope and place"] --> O{"In a tile of a region with a paint of its own?"}
  O -->|yes, that region's paint| L
  O -->|no, Windrise's| L["The field's shares there, read bilinearly, or grass where a paint has no field"]
  F --> O
  L --> E["Earth by the slope's band, where the paint has one"]
  E --> S["Sand by the height up from the shore, where it has one"]
  S --> N["Snow by the height up to the snow line, where it has one"]
  N --> P["Path by the distance from its nearest segment"]
  P --> R["Rock by the steeper slope's band, where it has one"]
  R --> W["Weights, summing to one"]
  NOISE["Seeded patches of the paint's scale"] --> C["Each layer's colour turned toward its patch colour"]
  W --> SUM["Colour: the layers summed by their weights"]
  C --> SUM
  SUM --> TILE["The tile's colour, and its coarse colour at the next level's vertex"]
```

- **A biome's paint is data.** `GroundPaint` holds each layer's two colours, how wide the patches they turn between are, the field that places its layers (`layerField`), and the rules a biome lays over them: the slopes bare earth and rock come in across, the heights sand and snow reach where a biome has a shore or a snow line, and its paths as segments with a width. A fitted paint (`createFieldGroundPaint`, over a field and its layers' colours, Windrise's being the field and the surfaces each terrain worker is loaded with) is its field and no rule: no slope band, no shore and no snow line, and no path segment, since its roads are the field's path layer `packages/genshin-engine/src/models/terrain/GroundPaint.ts`, `packages/genshin-world/src/services/world/createFieldGroundPaint.ts`.
- **Each region wears its own paint, where its tiles lie.** A region's paint is one record, its field beside its layers' colours (`regions/<region>/ground-paint`, fitted by `createRegionGroundPaintFit` `scripts/src/services/genshinAssets/fit/createRegionGroundPaintFit.ts`). It is read as the region's ground comes within reach and handed to the terrain worker with that ground (`readRegionGroundPaint` `packages/genshin-world/src/services/world/readRegionGroundPaint.ts`). A vertex takes the first region's paint whose field covers it, and Windrise's everywhere else (`createWorldGroundPaint` `packages/genshin-world/src/services/world/createWorldGroundPaint.ts`), so a region with no record yet is painted as Windrise is. Snezhnaya is the one region with a record: nearly all snow, with rock and sand and a little grass showing through.
- **The layers lie where the game's terrain places them.** As the working assumption (see Open), the game places its layers by cell, never by slope: each tile names the splat layer every four-metre cell is painted in, and each layer its kind ([game data formats](../game-data-formats/design.md)). So a ground's layers are a field of their shares, fitted from those cells (`fitGroundLayerField`): each cell within the terrain radius takes the ground layer its kind paints (`TerrainSplatKindGroundLayerMap`: grass, soil as earth, stone as rock, snow, and sand and Sumeru's desert as sand) `scripts/src/services/genshinAssets/fit/TerrainSplatKindGroundLayerMap.ts`, but for the stone the game paints its roads in, which the fit takes as the path (`readGroundLayerCells`; whether that stone is the path is open, see Open) `scripts/src/services/genshinAssets/fit/readGroundLayerCells.ts`; `BigWorldTerrain_3_-1.bin.dat` holds a 256-cell side, and each node of a grid over the radius holds the shares of the cells round it, splatted by how near each stands as a bilinear read gives them back, a node no cell reaches taking its nearest reached node's only when the grid floods, as Windrise's does (`fitGroundLayerField` floods, a region's fit does not; `computeGroundLayerField`) `scripts/src/services/genshinAssets/fit/computeGroundLayerField.ts`. A vertex reads the field bilinearly (`sampleGroundLayerField`) `packages/genshin-engine/src/terrain/sampleGroundLayerField.ts`. The field is our own parameters at the grid's resolution, never the game's texture `scripts/src/services/genshinAssets/fit/fitGroundLayerField.ts`, and every region's tiles hold their cells (`{data-root}/genshin-parity/extracted/<region>/world/TerrainData/`, read by `parseTerrainSplat` in `scripts/src/services/genshinAssets/world/parseTerrainSplat.ts`: 28 of the 35 tiles across the nine regions hold a 256-square cell map, and the other seven list no layer), so any region's field is fitted the same way.
- **Each layer paints its cells' colour.** A layer's colour is the mean of the base-map texels standing on the cells painted in it (`fitGroundLayerColours`, `Ground.layers` in the `windrise/surfaces` record) `scripts/src/services/genshinAssets/fit/fitGroundLayerColours.ts`, so the field and the colours are read off the same cells. A region's fit exports the base maps its tiles name before it reads them (`exportTerrainBaseMaps` `scripts/src/services/genshinAssets/fit/exportTerrainBaseMaps.ts`), and a node no cell reaches holds no layer there rather than its nearest node's, so the region's paint ends where its tiles do.
- **Rules are laid in order, each over what is under it.** Each rule a paint gives comes in by its own amount, a smoothstep across its band, and every layer already laid keeps only the rest, so the weights always sum to one and the last layer wins where two overlap: rock over everything on a cliff, path over sand on a beach road (`createGroundLayerWeights`). A path's amount is how near the point stands to its nearest segment, all of it within half the path's width and none past its falloff; segments are filed by the cells they reach, as the terrain's features are, so a point reads only the paths near it. A paint with no field lays its rules over grass `packages/genshin-engine/src/terrain/createGroundLayerWeights.ts`.
- **The weights are solved per vertex, in the worker.** The game's weights are data per texel, not something its shader works out, so ours take the same place: the terrain's worker reads them at each vertex off the main thread rather than per pixel every frame. With each layer a flat colour pair, blending the weights per pixel would draw the same colours the vertices interpolate, so the vertex colour is the paint (`createGroundPaintColor`) `packages/genshin-engine/src/terrain/createGroundPaintColor.ts`, solved in `packages/genshin-world/src/workers/terrainTile.worker.ts`.
- **The morph keeps working.** A vertex's coarse colour is painted the same way at the even vertex it collapses onto, with that level's slope, so a tile morphing to the next level paints the ground that level paints, and the material morphs the colour as it morphs the normal ([terrain](../terrain/design.md)) `packages/genshin-world/src/workers/terrainTile.worker.ts`.
- **Grass blades follow the ground's colour, and flowers the grass weight.** A blade grows where the captured ground's green stands past its threshold over its red and blue and the ground is past the water level (`MIN_GREENNESS` and `createGrassCell`'s `isGrown` in `packages/genshin-engine/src/vegetation/createGrassCell.ts`), so earth, rock, sand and path stay bare while their colours are not green. A flower grows where the Grass weight is at least `FLOWER_MIN_GRASS` (`computeWindrisePlants` in `packages/genshin-world/src/services/windrise/computeWindrisePlants.ts`, and the constant in `packages/genshin-world/src/services/windrise/constants.ts`). [vegetation](../vegetation/design.md) and [scatter](../scatter/design.md) own those placements.

## What it costs to run

- **A bilinear read, a few rules and a noise per vertex, in the worker `packages/genshin-engine/src/terrain/createGroundLayerWeights.ts`, `packages/genshin-engine/src/terrain/sampleGroundLayerField.ts`.** The field is four nodes' shares a layer, a band one smoothstep, a path one segment measure per path in the vertex's cell, and the patches one simplex sample.
- **A field held as data.** Windrise's is a grid over its two-kilometre square, each layer its cells hold to the hundredth: its published record is 64 by 64 nodes, 4,096 a layer, 70,065 bytes, with no share written to more than two decimals (`{cache-root}/content/fdea76ec911e840878bff3970065a868f545aff7098012c052251a68358449d3`, a single line of JSON) `packages/genshin-world/src/services/windrise/readWindriseData.ts`, `packages/genshin-world/src/generated/gameDataLock.json` (`windrise/ground-layers`, a hash only).
- **Nothing on the GPU.** The paint is the vertex colour the terrain already carried, so the ground's material and its draw are unchanged `packages/genshin-engine/src/terrain/createGroundPaintColor.ts`.

## Key files

| File                                                                   | Role                                                                                |
| :--------------------------------------------------------------------- | :---------------------------------------------------------------------------------- |
| `packages/genshin-engine/src/terrain/createGroundLayerWeights.ts`      | The layers' weights at a point: the field's shares, then each rule over them        |
| `packages/genshin-engine/src/terrain/sampleGroundLayerField.ts`        | A field's shares at a point, read bilinearly                                        |
| `packages/genshin-engine/src/terrain/createGroundPaintColor.ts`        | A vertex's colour from its weights and each layer's patched colour                  |
| `packages/genshin-engine/src/models/terrain/GroundPaint.ts`            | A biome's paint: its layers' colours, their patches, its field, the rules and paths |
| `packages/genshin-engine/src/models/terrain/GroundLayerField.ts`       | A grid of each layer's shares                                                       |
| `packages/genshin-engine/src/models/terrain/GroundLayer.ts`            | The layers a ground is painted in                                                   |
| `packages/genshin-world/src/services/world/createFieldGroundPaint.ts`  | A fitted paint: a field and its layers' colours                                     |
| `packages/genshin-world/src/services/world/createWorldGroundPaint.ts`  | Each region's paint where its tiles lie, and Windrise's everywhere else             |
| `packages/genshin-engine/src/terrain/checkIsGroundPainted.ts`          | Whether a field covers a point                                                      |
| `packages/genshin-world/src/workers/terrainTile.worker.ts`             | The world's ground painted by its paints, on one seed, once the worker is loaded    |
| `scripts/src/services/genshinAssets/fit/fitGroundLayerField.ts`        | A ground's field fitted from its terrain tiles' cells                               |
| `scripts/src/services/genshinAssets/fit/computeGroundLayerField.ts`    | Layered points splatted onto a grid's nodes as each layer's shares                  |
| `scripts/src/services/genshinAssets/fit/readGroundLayerCells.ts`       | The ground layer every cell of a tile is painted in, its road stone the path        |
| `scripts/src/services/genshinAssets/fit/fitGroundLayerColours.ts`      | Each layer's colour, the mean of the base-map texels on its cells                   |
| `scripts/src/services/genshinAssets/fit/createRegionGroundPaintFit.ts` | A region's paint fitted from its tiles: its field and its layers' colours           |

## Notes

- **The cell is the surface pass's call.** Windrise's field is fitted at `GROUND_LAYER_CELL_SIZE`, the cell at which the surface pass reads the Ground's colour inside its gate `scripts/src/services/genshinAssets/shared/constants.ts`. The cell sizes it was chosen against are [scene derivation](../scene-derivation/design.md)'s.
- **The game's layer textures carry detail under a metre.** Ours is a pair of colours across patches tens of metres wide `packages/genshin-engine/src/terrain/createGroundPaintColor.ts`; a per-pixel layer node would add that detail, and it is built only if the surface pass's structure, not its mean colour, says the ground needs it ([ground detail](../../../changes/genshin-ground-detail/design.md)).

## Open

The open checks for the blend and the layer placement are recorded with their requirements in [the spec](spec.md).

- [ ] **Painting costs a fraction of a tile's heights** — no source yet: no timing of the worker is recorded, and `packages/genshin-engine/src/terrain/computeTerrainTile.bench.md` times the heights alone at a fraction of a millisecond a call (under its `computeTerrainTile > 32 cells a side` and `computeTerrainTile > 64 cells a side` headings); a paint bench beside it, run by `pnpm bench` in `packages/genshin-engine`, would settle the ratio.
- [ ] **The game's layer textures carry detail under a metre** — no source yet: no checked layer texture measurement is cited; the seven layers' tiling sizes run 4 to 15 metres (`{data-root}/genshin-parity/extracted/windrise/world/TerrainData/BigWorldTerrain_1_-1.bin.dat`), so a texel under a metre needs each diffuse's pixel width, and the extract holds no layer diffuse.
- [ ] **Each cell in the terrain radius takes the layer its kind paints, and road stone is the path** — no source yet: the TerrainData layers [game data formats](../game-data-formats/design.md) names, not yet read for the road stone's layer; its diffuse id `1269405965739264337` has no hit in `{data-root}/genshin-parity/asset-index/gi-2.6.0.json` or `gi-7.1.0-derived.json`.

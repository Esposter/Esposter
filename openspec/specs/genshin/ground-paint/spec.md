## Purpose

The ground's colour painted in layers, as the game's terrain blends its own — grass, bare earth, sand, snow, path and rock. Where they lie is a field of each layer's shares fitted from its tiles' cells, read as the layer the game's tiles paint each four-metre cell (open, see Open), since the game places its layers by cell and never by slope (open, see Open); a rule of the slope, the height or a path's distance lays a layer over the field only where a biome has one. The layers' weights are solved per vertex in the terrain's worker, as the game holds its weights per texel, so the colour the ground morphs toward at the next level is painted the same way.

## Requirements

### Requirement: The ground is painted in weighted layers

The ground SHALL be painted in layers of grass, bare earth, sand, snow, path and rock, each blended by its weight at every point, with the weights summing to one.

#### Scenario: Weights sum to one at every point

- **GIVEN** a point on the ground is painted
- **WHEN** its layers' weights are read
- **THEN** the weights sum to one

### Requirement: Layers follow the game's cell painting, not the slope

Each layer's share at a place SHALL follow the layer the game paints that cell in. A biome's slope rule MAY lay bare earth or rock over that share, where the biome has the rule; the field's own shares SHALL NOT follow the slope.

#### Scenario: Steep ground painted as grass stays grass where no slope rule applies

- **GIVEN** a steep place whose cells the game paints as grass, in a biome with no slope rule
- **WHEN** the ground is painted
- **THEN** the place is grass rather than rock

### Requirement: A biome's slope, height and path rules apply only where it has them

A biome's slope, height and path rules SHALL lay their layer over the field only where that biome has the rule, so a biome with no rule keeps its field unchanged.

#### Scenario: Windrise keeps its field with no slope rule

- **GIVEN** Windrise's ground is painted
- **WHEN** a steep slope is reached
- **THEN** no slope rule changes the field's layers

### Requirement: Each rule takes its share from the layers laid before it

Each rule SHALL take its share from the layers already laid under it, so the last layer laid wins where two overlap.

#### Scenario: Rock lies over everything on a cliff

- **GIVEN** a cliff is steep enough for a rock rule
- **WHEN** the layers are laid
- **THEN** rock covers the cliff over the layers beneath it

#### Scenario: Path lies over sand on a beach road

- **GIVEN** a beach road crosses sand
- **WHEN** the layers are laid
- **THEN** the path covers the sand along the road

### Requirement: A path is full within half its width and fades past its falloff

A path's layer SHALL be full within half the path's width and SHALL fade out to none past its falloff.

#### Scenario: Path is full at its centre

- **GIVEN** a point lies within half the path's width of its segment
- **WHEN** the path's share is read
- **THEN** the path's share is full

#### Scenario: Path gives nothing past its falloff

- **GIVEN** a point lies past the path's falloff from its segment
- **WHEN** the path's share is read
- **THEN** the path gives none

### Requirement: Each layer's colour varies across seeded patches

Each layer's colour SHALL turn between its two colours across patches of its scale, and the same seed SHALL give the same pattern.

#### Scenario: Same seed gives the same pattern

- **GIVEN** a ground is painted with a seed
- **WHEN** it is painted again with the same seed
- **THEN** the same patches appear in the same places

### Requirement: Weights are solved per vertex off the main thread

The layers' weights SHALL be solved per vertex in the terrain's worker, not per pixel each frame.

#### Scenario: Tile's weights are solved in the worker

- **GIVEN** a terrain tile is loaded
- **WHEN** its ground is painted
- **THEN** the weights are solved in the worker at each vertex

### Requirement: A morphing tile paints the colour its next level paints

A tile morphing to the next level SHALL morph toward the colour that level paints at the same place.

#### Scenario: Morph target matches the next level's paint

- **GIVEN** a tile is morphing to the next level of detail
- **WHEN** the morph runs
- **THEN** the colour morphs toward the colour the next level paints

### Requirement: Flowers grow only where the grass layer dominates

Flowers SHALL grow only where the weights are nearly all grass. Grass blades follow the captured ground's green rather than the layers, as [vegetation](../vegetation/spec.md) states.

#### Scenario: Flowers grow only on nearly all grass

- **GIVEN** a point's weights are nearly all grass
- **WHEN** flowers are placed
- **THEN** flowers may grow there

### Requirement: A ground's field is fitted from its tiles' cells

Each ground's layer field SHALL be fitted from its terrain tiles' cells as a grid of each layer's shares. Windrise's field SHALL flood, so a place no cell reaches takes its nearest reached node's shares; a region's field SHALL NOT flood, so a place no cell reaches holds no layer, and the region's paint ends where its tiles do.

#### Scenario: Windrise's place no cell reaches takes the nearest node's shares

- **GIVEN** a grid node of Windrise's field is not reached by any cell
- **WHEN** the field is fitted
- **THEN** the node takes the shares of its nearest reached node

#### Scenario: A region's place no cell reaches holds no layer

- **GIVEN** a grid node of a region's field is not reached by any cell
- **WHEN** the field is fitted
- **THEN** the node holds no share of any layer

### Requirement: A region's ground wears its own paint where its tiles lie

A region with a fitted paint SHALL be painted by it where its terrain tiles lie, and all other ground SHALL be painted by Windrise's paint.

#### Scenario: A region's paint covers its own tiles

- **GIVEN** a region with a paint of its own
- **WHEN** a place inside its tiles is painted
- **THEN** the place takes the region's layers and colours

#### Scenario: Ground outside every painted region is Windrise's

- **GIVEN** a place no region's paint covers
- **WHEN** the place is painted
- **THEN** it takes Windrise's layers and colours

## Open

- [ ] **The game places its layers by cell, never by slope** — no source yet: the `groundTopic` investigation of the 32-metre field in `packages/genshin-world/src/components/World/Screen/Ground.reference.ts` measures the Ground colour "from 9.10 under the slope bands" against the cell field, which compares two placements and tests no tile; binning each tile's layer cells by its slope would settle "never".
- [ ] **The layer field is fitted from the layer the game's tiles paint each four-metre cell** — no source yet: the layer each cell is painted in, which the `BigWorldTerrain_*.bin.dat` tiles under `{data-root}/genshin-parity/extracted/mondstadt/world/TerrainData/` would settle, is not read here; the four-metre span of a tile is not read from the game.
- [ ] **Genshin's terrain blends its layers per texel in its shader** — no source yet: the extracted shaders spell no terrain, splat or ground in any file, and `{data-root}/genshin-parity/extracted/windrise/assets/Material` exports no terrain material; the shader that draws the tiles would settle it.
- [ ] **Genshin's tiles hold a weight per layer at every texel** — contradicted by `{data-root}/genshin-parity/extracted/windrise/world/TerrainData/BigWorldTerrain_1_-1.bin.dat` at byte 872: a count of 65,536 followed by one layer index per 4-metre cell, values 0 to 6; the page's own value is a weight per layer at every texel. Its layers name their masks by pointer, and no mask is in the extract.

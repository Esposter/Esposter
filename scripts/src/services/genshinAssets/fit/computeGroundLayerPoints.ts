import type { GroundLayerCellTile } from "#src/models/genshinAssets/fit/GroundLayerCellTile";
import type { GroundLayer } from "genshin-engine";

import { TERRAIN_TILE_SIZE } from "#src/services/genshinAssets/shared/constants";

// Every cell of a component's terrain tiles at its centre, in the layer its tile paints it in (`readGroundLayerCells`),
// In the world's axes round its origin: three's, x as the game's and z its mirror
export const computeGroundLayerPoints = (
  tiles: GroundLayerCellTile[],
  [originX, , originZ]: [number, number, number],
): { layer: GroundLayer; x: number; z: number }[] =>
  tiles.flatMap(({ cells, column, resolution, row }) => {
    const cellMetres = TERRAIN_TILE_SIZE / resolution;
    return cells.map((layer, index) => ({
      layer,
      x: column * TERRAIN_TILE_SIZE + ((index % resolution) + 0.5) * cellMetres - originX,
      z: originZ - (row * TERRAIN_TILE_SIZE + (Math.floor(index / resolution) + 0.5) * cellMetres),
    }));
  });

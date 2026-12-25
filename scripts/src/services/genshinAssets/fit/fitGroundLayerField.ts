import type { GroundLayerCellTile } from "#src/models/genshinAssets/fit/GroundLayerCellTile";
import type { GroundLayerField } from "#src/models/genshinAssets/fit/GroundLayerField";

import { computeGroundLayerField } from "#src/services/genshinAssets/fit/computeGroundLayerField";
import { computeGroundLayerPoints } from "#src/services/genshinAssets/fit/computeGroundLayerPoints";

// A component's ground layers as a field over the terrain radius round the world's origin. Every cell of its terrain
// Tiles within the radius is the same share of the ground, and is splatted onto a grid of the cell size over the
// Radius's square (`computeGroundLayerField`)
export const fitGroundLayerField = (
  tiles: GroundLayerCellTile[],
  origin: [number, number, number],
  terrainRadius: number,
  cellSize: number,
): GroundLayerField => {
  const nodeCount = Math.ceil((2 * terrainRadius) / cellSize) + 1;
  return computeGroundLayerField(
    computeGroundLayerPoints(tiles, origin).filter(({ x, z }) => Math.hypot(x, z) <= terrainRadius),
    { cellSize, isFlooded: true, origin: [-terrainRadius, -terrainRadius], size: [nodeCount, nodeCount] },
  );
};

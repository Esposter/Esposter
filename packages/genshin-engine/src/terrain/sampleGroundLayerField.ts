import type { GroundLayerField } from "#src/models/terrain/GroundLayerField";

import { GroundLayer, GroundLayers } from "#src/models/terrain/GroundLayer";
import { takeOne } from "#src/services/shared/takeOne";
import { blendGridNodes } from "#src/terrain/blendGridNodes";

// Writes each layer's share a field gives at a point into the weights: blended bilinearly from the four nodes round it,
// Kept to the grid's edges and summing to one, or all grass where the field names no layer. The weights are the
// Caller's record, so no point allocates
export const sampleGroundLayerField = (
  { cellSize, layers, origin, size }: GroundLayerField,
  x: number,
  z: number,
  weights: Record<GroundLayer, number>,
): void => {
  const sizeX = takeOne(size, 0);
  const sizeZ = takeOne(size, 1);
  const column = Math.min(Math.max((x - takeOne(origin, 0)) / cellSize, 0), sizeX - 1);
  const row = Math.min(Math.max((z - takeOne(origin, 1)) / cellSize, 0), sizeZ - 1);
  let total = 0;
  for (const layer of GroundLayers) {
    const shares = layers[layer];
    const share = shares === undefined ? 0 : blendGridNodes(shares, sizeX, sizeZ, column, row);
    weights[layer] = share;
    total += share;
  }
  if (total === 0) {
    weights[GroundLayer.Grass] = 1;
    return;
  }
  for (const layer of GroundLayers) weights[layer] /= total;
};

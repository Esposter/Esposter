import type { GroundLayerField } from "#src/models/terrain/GroundLayerField";

import { GroundLayers } from "#src/models/terrain/GroundLayer";
import { takeOne } from "#src/services/shared/takeOne";

// Whether a field paints the ground at a point: the point stands on its grid, and the node nearest it holds a share of
// Some layer. A field fitted from a region's terrain tiles holds none where the region has no tile
export const checkIsGroundPainted = (
  { cellSize, layers, origin, size }: GroundLayerField,
  x: number,
  z: number,
): boolean => {
  const sizeX = takeOne(size, 0);
  const column = Math.round((x - takeOne(origin, 0)) / cellSize);
  const row = Math.round((z - takeOne(origin, 1)) / cellSize);
  if (column < 0 || row < 0 || column >= sizeX || row >= takeOne(size, 1)) return false;
  const node = row * sizeX + column;
  for (const layer of GroundLayers) if (layers[layer]?.[node]) return true;
  return false;
};

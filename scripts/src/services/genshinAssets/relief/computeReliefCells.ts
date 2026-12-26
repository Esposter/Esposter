import type { ReliefCells } from "#src/models/genshinAssets/relief/ReliefCells";
import type { WorldLand } from "#src/models/genshinAssets/relief/WorldLand";
import type { TerrainBounds } from "genshin-engine";

import { blurGrey } from "#src/services/genshinParity/shared/blurGrey";
import { RELIEF_CELL_SIZE } from "genshin-world/definitions";
import { MathUtils } from "three";

// How far the ground is smoothed before a slope is read, in cells, so one step of it is not drawn as a speck
const GROUND_BLUR_CELLS = 1;
// Provisional: the light the land is drawn in, from the top left of the map as its painted hills are, by how much a
// Metre risen a metre brightens or darkens it and the most it may
const LIGHT_SHARE = 0.18;
const LIGHT_MIN = 0.74;
const LIGHT_MAX = 1.16;
// A region's land over the box its relief is drawn on. The map's up is the catalogue's rising x and its right the
// Rising z, so land facing the top left falls as x rises and climbs as z does
export const computeReliefCells = (
  { maxX, maxZ, minX, minZ }: TerrainBounds,
  { getGroundHeight, getHeightOverWater }: WorldLand,
): ReliefCells => {
  const columns = (maxX - minX) / RELIEF_CELL_SIZE;
  const rows = (maxZ - minZ) / RELIEF_CELL_SIZE;
  const heights = new Float32Array(columns * rows);
  const rawGround = new Float32Array(heights.length);
  for (let row = 0; row < rows; row++)
    for (let column = 0; column < columns; column++) {
      const cell = row * columns + column;
      const [cellX, cellZ] = [minX + (column + 0.5) * RELIEF_CELL_SIZE, minZ + (row + 0.5) * RELIEF_CELL_SIZE];
      const groundHeight = getGroundHeight(cellX, cellZ);
      heights[cell] = getHeightOverWater(cellX, cellZ, groundHeight);
      rawGround[cell] = groundHeight;
    }
  const ground = blurGrey(rawGround, columns, rows, GROUND_BLUR_CELLS);
  const slopes = new Float32Array(heights.length);
  const lights = new Float32Array(heights.length);
  // The rise across a cell from its neighbours each way, and from the one it has at the box's edge
  const getRise = (cell: number, step: number, isFirst: boolean, isLast: boolean): number =>
    ((ground[cell + (isLast ? 0 : step)] ?? 0) - (ground[cell - (isFirst ? 0 : step)] ?? 0)) /
    ((isFirst || isLast ? 1 : 2) * RELIEF_CELL_SIZE);
  for (let row = 0; row < rows; row++)
    for (let column = 0; column < columns; column++) {
      const cell = row * columns + column;
      const riseX = getRise(cell, 1, column === 0, column === columns - 1);
      const riseZ = getRise(cell, columns, row === 0, row === rows - 1);
      slopes[cell] = Math.hypot(riseX, riseZ);
      lights[cell] = MathUtils.clamp(1 - (riseX - riseZ) * LIGHT_SHARE, LIGHT_MIN, LIGHT_MAX);
    }
  return { columns, heights, lights, rows, slopes };
};

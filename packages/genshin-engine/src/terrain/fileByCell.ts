import type { TerrainBounds } from "#src/models/terrain/TerrainBounds";

import { takeOne } from "#src/services/shared/takeOne";
import { TERRAIN_CELL_SIZE } from "#src/terrain/constants";
import { getTerrainTileKey } from "#src/terrain/getTerrainTileKey";

const toCell = (coordinate: number): number => Math.floor(coordinate / TERRAIN_CELL_SIZE);
// The items whose bounds cover the cell a point stands in, so a point reads one cell's list rather than every item. A
// Cell is filed the first time a point in it is read and kept after, since most readers visit a few of the thousands
// Of cells a region's items cover. A cell is keyed by the packed tile key of level zero, so a query builds no string
export const fileByCell = <T>(
  items: readonly T[],
  getBounds: (item: T) => TerrainBounds,
): ((x: number, z: number) => readonly T[]) => {
  const itemCells = items.map((item) => {
    const { maxX, maxZ, minX, minZ } = getBounds(item);
    return { maxColumn: toCell(maxX), maxRow: toCell(maxZ), minColumn: toCell(minX), minRow: toCell(minZ) };
  });
  const cellItemsMap = new Map<number, readonly T[]>();
  return (x, z) => {
    const column = toCell(x);
    const row = toCell(z);
    const key = getTerrainTileKey(0, column, row);
    const heldItems = cellItemsMap.get(key);
    if (heldItems) return heldItems;
    const cellItems = items.filter((_item, index) => {
      const { maxColumn, maxRow, minColumn, minRow } = takeOne(itemCells, index);
      return column >= minColumn && column <= maxColumn && row >= minRow && row <= maxRow;
    });
    cellItemsMap.set(key, cellItems);
    return cellItems;
  };
};

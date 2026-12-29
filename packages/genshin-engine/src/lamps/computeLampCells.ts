import type { Lamp } from "#src/models/lamps/Lamp";
import type { LampCells } from "#src/models/lamps/LampCells";

import { checkIsCellLit } from "#src/lamps/checkIsCellLit";
import { LAMP_CELL_SIZE } from "#src/lamps/constants";
import { takeOne } from "#src/services/shared/takeOne";

const AXES = [0, 1, 2] as const;
// Which lamps light each cube of the space they reach, so a point is lit by its own cube's lamps and no others. A lamp
// Costs the cubes in its reach alone, and is listed by those its cone touches
export const computeLampCells = (lamps: readonly Lamp[]): LampCells => {
  const counts: [number, number, number] = [0, 0, 0];
  const origin: [number, number, number] = [0, 0, 0];
  if (lamps.length === 0) return { counts, entries: new Float32Array(1), origin };
  for (const axis of AXES) {
    let min = Infinity;
    let max = -Infinity;
    for (const { position, reach } of lamps) {
      min = Math.min(min, position[axis] - reach);
      max = Math.max(max, position[axis] + reach);
    }
    origin[axis] = min;
    counts[axis] = Math.floor((max - min) / LAMP_CELL_SIZE) + 1;
  }
  const [width, height, depth] = counts;
  const cellCount = width * height * depth;
  // Each cube a lamp lights beside the lamp, lamp by lamp, and how many lamps each cube has
  const litCells: number[] = [];
  const litLamps: number[] = [];
  const lampCounts = new Uint32Array(cellCount);
  for (const [index, lamp] of lamps.entries()) {
    const { position, reach } = lamp;
    const x = position[0] - origin[0];
    const y = position[1] - origin[1];
    const z = position[2] - origin[2];
    const lastLayer = Math.min(Math.floor((z + reach) / LAMP_CELL_SIZE), depth - 1);
    const lastRow = Math.min(Math.floor((y + reach) / LAMP_CELL_SIZE), height - 1);
    const lastColumn = Math.min(Math.floor((x + reach) / LAMP_CELL_SIZE), width - 1);
    for (let layer = Math.max(Math.floor((z - reach) / LAMP_CELL_SIZE), 0); layer <= lastLayer; layer++)
      for (let row = Math.max(Math.floor((y - reach) / LAMP_CELL_SIZE), 0); row <= lastRow; row++)
        for (let column = Math.max(Math.floor((x - reach) / LAMP_CELL_SIZE), 0); column <= lastColumn; column++) {
          const cellX = (column + 0.5) * LAMP_CELL_SIZE - x;
          const cellY = (row + 0.5) * LAMP_CELL_SIZE - y;
          const cellZ = (layer + 0.5) * LAMP_CELL_SIZE - z;
          if (!checkIsCellLit(lamp, cellX, cellY, cellZ)) continue;
          const cell = (layer * height + row) * width + column;
          litCells.push(cell);
          litLamps.push(index);
          lampCounts[cell] = takeOne(lampCounts, cell) + 1;
        }
  }
  const entries = new Float32Array(cellCount + 1 + litCells.length);
  // Where the next lamp of each cube is written, which opens where the cube's own start
  const cursors = new Uint32Array(cellCount);
  let start = cellCount + 1;
  for (let cell = 0; cell < cellCount; cell++) {
    entries[cell] = start;
    cursors[cell] = start;
    start += takeOne(lampCounts, cell);
  }
  entries[cellCount] = start;
  for (let entry = 0; entry < litCells.length; entry++) {
    const cell = takeOne(litCells, entry);
    const cursor = takeOne(cursors, cell);
    entries[cursor] = takeOne(litLamps, entry);
    cursors[cell] = cursor + 1;
  }
  return { counts, entries, origin };
};

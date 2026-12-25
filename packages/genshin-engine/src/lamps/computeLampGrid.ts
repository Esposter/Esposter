import type { Lamp } from "#src/models/lamps/Lamp";
import type { LampGrid } from "#src/models/lamps/LampGrid";

import { LAMP_CELL_SIZE, LAMP_REACH } from "#src/lamps/constants";
import { takeOne } from "#src/services/shared/takeOne";

const CHANNEL_COUNT = 4;
const AXES = [0, 1, 2] as const;
// The light lamps throw round them, held in cells over the ground they reach. Each lamp's falls with the square of the
// Distance, never nearer than a cell, whose light is one value, and is windowed to none at its reach, so a lamp costs
// The cells it reaches and no others. None stands past the grid's edge, so its rim is dark
export const computeLampGrid = (lamps: readonly Lamp[]): LampGrid => {
  const origin: [number, number, number] = [0, 0, 0];
  const size: [number, number, number] = [1, 1, 1];
  for (const axis of AXES) {
    let min = Infinity;
    let max = -Infinity;
    for (const { position } of lamps) {
      min = Math.min(min, position[axis]);
      max = Math.max(max, position[axis]);
    }
    if (min > max) continue;
    origin[axis] = min - LAMP_REACH;
    size[axis] = Math.ceil((max - min + LAMP_REACH * 2) / LAMP_CELL_SIZE) + 1;
  }
  const [width, height, depth] = size;
  const data = new Float32Array(width * height * depth * CHANNEL_COUNT);
  const reachCells = LAMP_REACH / LAMP_CELL_SIZE;
  for (const { flux, position } of lamps) {
    const x = (position[0] - origin[0]) / LAMP_CELL_SIZE;
    const y = (position[1] - origin[1]) / LAMP_CELL_SIZE;
    const z = (position[2] - origin[2]) / LAMP_CELL_SIZE;
    for (let layer = Math.ceil(z - reachCells); layer <= z + reachCells; layer++)
      for (let row = Math.ceil(y - reachCells); row <= y + reachCells; row++)
        for (let column = Math.ceil(x - reachCells); column <= x + reachCells; column++) {
          const squaredDistance = (column - x) ** 2 + (row - y) ** 2 + (layer - z) ** 2;
          const share = 1 - squaredDistance / reachCells ** 2;
          if (share <= 0) continue;
          const falloff = share ** 2 / (Math.max(squaredDistance, 1) * LAMP_CELL_SIZE ** 2);
          const cell = ((layer * height + row) * width + column) * CHANNEL_COUNT;
          for (const channel of AXES) data[cell + channel] = takeOne(data, cell + channel) + flux[channel] * falloff;
        }
  }
  return { data, origin, size };
};

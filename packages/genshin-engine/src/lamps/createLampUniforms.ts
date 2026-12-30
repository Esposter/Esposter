import type { LampUniforms } from "#src/models/lamps/LampUniforms";

import { computeLampCells } from "#src/lamps/computeLampCells";
import { createLampTextures } from "#src/lamps/createLampTextures";
import { Vector3 } from "three";
import { texture, uniform } from "three/tsl";

// The lamps every material is lit by before any is in reach: none, in no cube
export const createLampUniforms = (): LampUniforms => {
  const { cells, falloffs, lamps, shadows } = createLampTextures([], computeLampCells([]));
  return {
    cellCounts: uniform(new Vector3()),
    cellOrigin: uniform(new Vector3()),
    cells: texture(cells),
    falloffs: texture(falloffs),
    lamps: texture(lamps),
    origin: uniform(new Vector3()),
    shadows: texture(shadows),
  };
};

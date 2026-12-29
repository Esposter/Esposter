import type { LampUniforms } from "#src/models/lamps/LampUniforms";

import { computeLampCells } from "#src/lamps/computeLampCells";
import { createLampCellTexture } from "#src/lamps/createLampCellTexture";
import { createLampFalloffTexture } from "#src/lamps/createLampFalloffTexture";
import { createLampTexture } from "#src/lamps/createLampTexture";
import { Vector3 } from "three";
import { texture, uniform } from "three/tsl";

// The lamps every material is lit by before any is in reach: none, in no cube
export const createLampUniforms = (): LampUniforms => ({
  cellCounts: uniform(new Vector3()),
  cellOrigin: uniform(new Vector3()),
  cells: texture(createLampCellTexture(computeLampCells([]))),
  falloffs: texture(createLampFalloffTexture([undefined])),
  lamps: texture(createLampTexture([], [])),
  origin: uniform(new Vector3()),
});

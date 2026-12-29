import type { Lamp } from "#src/models/lamps/Lamp";
import type { LampUniforms } from "#src/models/lamps/LampUniforms";
import type { DataTexture } from "three";

import { computeLampCells } from "#src/lamps/computeLampCells";
import { createLampCellTexture } from "#src/lamps/createLampCellTexture";
import { createLampFalloffTexture } from "#src/lamps/createLampFalloffTexture";
import { createLampTexture } from "#src/lamps/createLampTexture";
import { listLampFalloffs } from "#src/lamps/listLampFalloffs";

// Lights every material by these lamps in place of those before them, whose textures are freed. The lamps' texture is
// Handed back for their hour to be written into (`writeLampLights`), and none shines until it is
export const syncLamps = (
  { cellCounts, cellOrigin, cells, falloffs: falloffsNode, lamps: lampsNode }: LampUniforms,
  lamps: readonly Lamp[],
): DataTexture => {
  const lampCells = computeLampCells(lamps);
  cellCounts.value.fromArray(lampCells.counts);
  cellOrigin.value.fromArray(lampCells.origin);
  cells.value.dispose();
  cells.value = createLampCellTexture(lampCells);
  const { falloffs, rows } = listLampFalloffs(lamps);
  falloffsNode.value.dispose();
  falloffsNode.value = createLampFalloffTexture(falloffs);
  const lampTexture = createLampTexture(lamps, rows);
  lampsNode.value.dispose();
  lampsNode.value = lampTexture;
  return lampTexture;
};

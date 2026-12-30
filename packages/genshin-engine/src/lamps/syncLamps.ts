import type { LampTextures } from "#src/models/lamps/LampTextures";
import type { LampUniforms } from "#src/models/lamps/LampUniforms";

// Lights every material by the lamps of these textures (`createLampTextures`), in place of those before them, whose
// Textures are freed
export const syncLamps = (
  lampUniforms: LampUniforms,
  { cells, counts, falloffs, lamps, origin, shadows }: LampTextures,
): void => {
  lampUniforms.cellCounts.value.fromArray(counts);
  lampUniforms.cellOrigin.value.fromArray(origin);
  lampUniforms.cells.value.dispose();
  lampUniforms.cells.value = cells;
  lampUniforms.falloffs.value.dispose();
  lampUniforms.falloffs.value = falloffs;
  lampUniforms.lamps.value.dispose();
  lampUniforms.lamps.value = lamps;
  lampUniforms.shadows.value.dispose();
  lampUniforms.shadows.value = shadows;
};

import type { WorldPlacement } from "#src/models/genshinAssets/world/WorldPlacement";
import type { GroundPoint } from "genshin-engine";

// Whether a placement stands within the square of half side `viewMetres` round a capital's place, in the game's axes
export const checkIsInView = (
  { position: [x, , z] }: WorldPlacement,
  { x: centerX, z: centerZ }: GroundPoint,
  viewMetres: number,
): boolean => Math.abs(x - centerX) <= viewMetres && Math.abs(z - centerZ) <= viewMetres;

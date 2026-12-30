import type { WorldPlacement } from "#src/models/genshinAssets/world/WorldPlacement";
import type { WorldView } from "#src/models/genshinAssets/world/WorldView";

import { computeOutlineDistance } from "genshin-engine";

// Whether a placement stands within a world's view: its place's square, or any of its areas' outlines
export const checkIsInView = (
  { position: [x, , z] }: WorldPlacement,
  { outlines, place, viewMetres }: WorldView,
): boolean =>
  (Math.abs(x - place.x) <= viewMetres && Math.abs(z - place.z) <= viewMetres) ||
  outlines.some((outline) => computeOutlineDistance(outline, x, z) === 0);

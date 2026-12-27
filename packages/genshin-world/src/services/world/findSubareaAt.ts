import type { CatalogueSubarea } from "#src/models/world/CatalogueSubarea";

import { computeOutlineDistance } from "genshin-engine/pure";

// The subarea a place stands in: the first of those given with an outline that holds it, and none where no outline does
export const findSubareaAt = (
  subareas: readonly CatalogueSubarea[],
  x: number,
  z: number,
): CatalogueSubarea | undefined =>
  subareas.find(({ outlines }) => outlines.some((outline) => computeOutlineDistance(outline, x, z) === 0));

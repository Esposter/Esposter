import type { Vector } from "#src/models/shared/Vector";

import { computeFaceNormal } from "#src/services/genshinAssets/fit/computeFaceNormal";

// The area of a triangle from its corners
export const computeTriangleArea = (
  first: Readonly<Vector>,
  second: Readonly<Vector>,
  third: Readonly<Vector>,
): number => Math.hypot(...computeFaceNormal(first, second, third)) / 2;

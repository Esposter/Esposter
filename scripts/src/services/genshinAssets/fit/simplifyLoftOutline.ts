import type { OutlinePoint } from "#src/models/genshinAssets/fit/OutlinePoint";

import { computeCrossProduct } from "#src/services/genshinAssets/fit/computeCrossProduct";
import { LOFT_CORNER_AREA_SHARE, LOFT_MAX_CORNERS } from "#src/services/genshinAssets/shared/constants";
import { takeOne } from "@esposter/shared";

const MIN_CORNERS = 4;
// A convex outline with the corners it can lose dropped, the one whose loss moves the least area first, until it has
// No more than `LOFT_MAX_CORNERS` and every corner left is worth its share of the outline's rectangle. A triangle and
// A rectangle keep theirs
export const simplifyLoftOutline = (outline: readonly OutlinePoint[], rectangleArea: number): OutlinePoint[] => {
  let corners = [...outline];
  while (corners.length > MIN_CORNERS) {
    let leastArea = Infinity;
    let leastIndex = 0;
    for (const [index, corner] of corners.entries()) {
      const before = takeOne(corners, (index + corners.length - 1) % corners.length);
      const after = takeOne(corners, (index + 1) % corners.length);
      const area = Math.abs(computeCrossProduct(before, corner, after)) / 2;
      if (area >= leastArea) continue;
      leastArea = area;
      leastIndex = index;
    }
    if (corners.length <= LOFT_MAX_CORNERS && leastArea > rectangleArea * LOFT_CORNER_AREA_SHARE) break;
    corners = corners.toSpliced(leastIndex, 1);
  }
  return corners;
};

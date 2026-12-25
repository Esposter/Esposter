import type { GroundPoint } from "genshin-engine";

import { ShapeUtils } from "three";

// The area an outline holds on the ground, whichever way round it runs
export const computeOutlineArea = (outline: readonly GroundPoint[]): number =>
  Math.abs(ShapeUtils.area(outline.map(({ x, z }) => ({ x, y: z }))));

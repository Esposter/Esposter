import type { WaterSurface } from "#src/models/water/WaterSurface";

import { Box2, Vector2 } from "three";

// The box on the ground a place's waters span, its x across and its z up. The place's own sea reaches the box's edges,
// So a point in it that no surface covers is dry land
export const computeWaterBox = (surfaces: readonly WaterSurface[]): Box2 => {
  const box = new Box2();
  const point = new Vector2();
  for (const { outline } of surfaces) for (const { x, z } of outline) box.expandByPoint(point.set(x, z));
  return box;
};

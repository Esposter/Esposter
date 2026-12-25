import type { WaterSurface } from "#src/models/water/WaterSurface";

import { computeWaterBox } from "#src/water/computeWaterBox";
import { NO_WATER_LEVEL } from "#src/water/constants";
import { computeOutlineSignedDistance } from "#src/world/computeOutlineSignedDistance";
import { Vector2 } from "three";

// The water's level at a point: the highest surface there among the waters of the place whose box holds the point, no
// Water where none of them reaches it, and the world's one sea outside every place's box
export const createWaterLevelQuery = (
  seaLevel: number,
  placeWaters: readonly (readonly WaterSurface[])[],
): ((x: number, z: number) => number) => {
  const places = placeWaters.map((surfaces) => ({
    box: computeWaterBox(surfaces),
    surfaces: surfaces.map((surface) => ({ box: computeWaterBox([surface]), surface })),
  }));
  const point = new Vector2();
  return (x, z) => {
    point.set(x, z);
    let isInPlace = false;
    let waterLevel = NO_WATER_LEVEL;
    for (const { box, surfaces } of places) {
      if (!box.containsPoint(point)) continue;
      isInPlace = true;
      for (const {
        box: surfaceBox,
        surface: { level, outline },
      } of surfaces)
        if (level > waterLevel && surfaceBox.containsPoint(point) && computeOutlineSignedDistance(outline, x, z) >= 0)
          waterLevel = level;
    }
    return isInPlace ? waterLevel : seaLevel;
  };
};

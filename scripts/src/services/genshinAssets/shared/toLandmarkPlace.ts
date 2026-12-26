import type { ScenePlace } from "#src/models/genshinAssets/world/ScenePlace";
import type { GroundPoint } from "genshin-engine";
import type { LandmarkArrival } from "genshin-world";

import { toRegionAxesPlace } from "#src/services/genshinAssets/shared/toRegionAxesPlace";

// A place of the scene as a landmark's own or as where a jump to it lands: its place and turn carried into the region's
// Axes round the origin as every other place is, and how far over the world's ground the floor it stands on is
// (`readFloorOffset`)
export const toLandmarkPlace = (
  { height, position, turnDegrees }: ScenePlace,
  origin: readonly [number, number, number],
  getFloorOffset: (height: number, place: GroundPoint) => number,
): LandmarkArrival => {
  const place = toRegionAxesPlace(position, turnDegrees, origin);
  return { heightOffset: getFloorOffset(height, place.position), ...place };
};

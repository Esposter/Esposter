import type { SceneTransportPoint } from "#src/models/genshinAssets/world/SceneTransportPoint";
import type { GroundPoint } from "genshin-engine";

import { computeUpperMedian } from "#src/services/recreation/statistics/computeUpperMedian";

// The median place of waypoints in the game's axes, where a capital stands
export const computeWaypointsPlace = (waypoints: readonly SceneTransportPoint[]): GroundPoint => ({
  x: computeUpperMedian(waypoints.map(({ position }) => position.x)),
  z: computeUpperMedian(waypoints.map(({ position }) => position.z)),
});

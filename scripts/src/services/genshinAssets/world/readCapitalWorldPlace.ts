import type { GroundPoint } from "genshin-engine";
import type { RegionId } from "genshin-world/definitions";

import { readCapitalWaypoints } from "#src/services/genshinAssets/world/readCapitalWaypoints";
import { computeUpperMedian } from "#src/services/recreation/statistics/computeUpperMedian";

// A region's capital's place in the game's axes, the median place of its waypoints
export const readCapitalWorldPlace = async (region: RegionId): Promise<GroundPoint> => {
  const waypoints = await readCapitalWaypoints(region);
  return {
    x: computeUpperMedian(waypoints.map(({ position }) => position.x)),
    z: computeUpperMedian(waypoints.map(({ position }) => position.z)),
  };
};

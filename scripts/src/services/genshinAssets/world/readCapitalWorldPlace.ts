import type { GroundPoint } from "genshin-engine";
import type { RegionId } from "genshin-world/definitions";

import { computeWaypointsPlace } from "#src/services/genshinAssets/world/computeWaypointsPlace";
import { readCapitalWaypoints } from "#src/services/genshinAssets/world/readCapitalWaypoints";
import { takeOne } from "@esposter/shared";

// A region's capital's place in the game's axes, the median place of its waypoints
export const readCapitalWorldPlace = async (region: RegionId): Promise<GroundPoint> => {
  const capitalWaypoints = await readCapitalWaypoints([region]);
  return computeWaypointsPlace(takeOne([...capitalWaypoints.values()]));
};

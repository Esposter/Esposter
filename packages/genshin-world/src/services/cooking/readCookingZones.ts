import type { CookingZones } from "#src/models/cooking/CookingZones";

import { DELICIOUS_ZONE_SHARE } from "#src/services/cooking/constants";

// The zones of a recipe's indicator from its zone parameters, the first the centre of the regular zone along the bar
// And the second its width. Provisional: which parameter lays out which zone awaits the Cooking zones item of the
// Genshin roadmap, and the delicious zone's share of the width is DELICIOUS_ZONE_SHARE until the game's cooking data
// Reads the zone
export const readCookingZones = ([centre, regularWidth]: [number, number]): CookingZones => {
  const regularHalfWidth = regularWidth / 2;
  const deliciousHalfWidth = regularHalfWidth * DELICIOUS_ZONE_SHARE;
  return {
    delicious: [centre - deliciousHalfWidth, centre + deliciousHalfWidth],
    regular: [centre - regularHalfWidth, centre + regularHalfWidth],
  };
};

import type { FishingPool } from "#src/models/fishing/FishingPool";
import type { FishingStock } from "#src/models/fishing/FishingStock";

import { FishingStockType } from "#src/models/fishing/FishingStockType";
import { checkIsDaylight } from "#src/services/time/checkIsDaylight";

// The stock a pool draws from at an hour of the game's day: the one held at every hour, or the day's in
// Daylight and the night's otherwise. Undefined where the pool holds no stock for that time
export const pickFishingStock = (pool: FishingPool, hour: number): FishingStock | undefined => {
  const timedType = checkIsDaylight(hour) ? FishingStockType.Day : FishingStockType.Night;
  return pool.stocks.find(({ type }) => type === FishingStockType.Any || type === timedType);
};

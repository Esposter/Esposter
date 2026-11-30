import type { ShopGood } from "#src/models/shop/ShopGood";

import { ShopRefresh } from "#src/models/shop/ShopRefresh";
import { MORA_ITEM_ID } from "#src/services/inventory/constants";
import { describe } from "vitest";

const EPOCH = Temporal.Instant.fromEpochMilliseconds(0);

// A limited good that refreshes each game day, and the moment the daily-refresh suites read it at
export const DAILY_LIMITED_GOOD: ShopGood = {
  beginTime: EPOCH.toString(),
  buyLimit: 3,
  costs: [{ count: 2, itemId: MORA_ITEM_ID }],
  endTime: EPOCH.add({ hours: 876_000 }).toString(),
  goodsId: 7,
  itemCount: 1,
  itemId: 1,
  minPlayerLevel: 1,
  refresh: ShopRefresh.Daily,
};
export const DAILY_NOW = EPOCH.add({ hours: 300 });
// Forty days past the epoch, a morning in February, after the month's refresh on its first
export const MONTHLY_NOW = EPOCH.add({ hours: 24 * 40 });

describe.todo("constants");

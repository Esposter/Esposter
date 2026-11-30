import { ShopRefresh } from "#src/models/shop/ShopRefresh";
import { computeNextDailyReset } from "#src/services/time/computeNextDailyReset";
import { computeNextMonthlyReset } from "#src/services/time/computeNextMonthlyReset";
import { computeNextWeeklyReset } from "#src/services/time/computeNextWeeklyReset";
import { exhaustiveGuard } from "@esposter/shared";

// The refresh after the one at or before `now`, which a good's countdown runs to. Undefined for a good that never
// Refreshes
export const computeNextShopRefreshTime = (
  refresh: ShopRefresh,
  now: Temporal.Instant,
): Temporal.Instant | undefined => {
  switch (refresh) {
    case ShopRefresh.None:
      return undefined;
    case ShopRefresh.Daily:
      return computeNextDailyReset(now);
    case ShopRefresh.Weekly:
      return computeNextWeeklyReset(now);
    case ShopRefresh.Monthly:
      return computeNextMonthlyReset(now);
    default:
      return exhaustiveGuard(refresh);
  }
};

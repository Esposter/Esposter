import { ShopRefresh } from "#src/models/shop/ShopRefresh";
import { SHOP_NEVER_REFRESHED_AT } from "#src/services/shop/constants";
import { computeLastDailyReset } from "#src/services/time/computeLastDailyReset";
import { computeLastMonthlyReset } from "#src/services/time/computeLastMonthlyReset";
import { computeLastWeeklyReset } from "#src/services/time/computeLastWeeklyReset";
import { exhaustiveGuard } from "@esposter/shared";

// The refresh of a kind at or before `now`, read off the server's one reset clock. A good that never refreshes has its
// Purchases counted from the epoch
export const computeShopRefreshTime = (refresh: ShopRefresh, now: Temporal.Instant): Temporal.Instant => {
  switch (refresh) {
    case ShopRefresh.None:
      return SHOP_NEVER_REFRESHED_AT;
    case ShopRefresh.Daily:
      return computeLastDailyReset(now);
    case ShopRefresh.Weekly:
      return computeLastWeeklyReset(now);
    case ShopRefresh.Monthly:
      return computeLastMonthlyReset(now);
    default:
      return exhaustiveGuard(refresh);
  }
};

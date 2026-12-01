import type { ForgeProgress } from "#src/models/forging/ForgeProgress";
import type { ForgeRecipe } from "#src/models/forging/ForgeRecipe";

import { readForgedPointsToday } from "#src/services/forging/readForgedPointsToday";
import { computeGameDay } from "#src/services/time/computeGameDay";

// Whether `count` units of a recipe would take the game day's forge points past `dailyPointCap` at `now`.
// The points are counted from the game's day, which starts at its hour in the game's time zone.
// So a day's points restart when that day changes.
export const checkIsForgeDailyCapReached = (
  recipe: ForgeRecipe,
  count: number,
  progress: ForgeProgress,
  now: Temporal.Instant,
  dailyPointCap: number,
): boolean => {
  const forgedPoints = readForgedPointsToday(progress, computeGameDay(now));
  return forgedPoints + recipe.forgePoint * count > dailyPointCap;
};

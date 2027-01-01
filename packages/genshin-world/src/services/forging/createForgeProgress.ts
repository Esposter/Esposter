import type { ForgeProgress } from "#src/models/forging/ForgeProgress";
import type { ForgingSave } from "#src/models/forging/ForgingSave";

import { computeGameDay } from "#src/services/time/computeGameDay";

// The clock resets only the daily charge. Orders keep their original timing across a reset.
export const createForgeProgress = (now: Temporal.Instant, saved?: ForgingSave): ForgeProgress => {
  const forgedPointsDay = computeGameDay(now);
  const dailyPoints = saved?.dailyPoints;
  return {
    forgedPoints: dailyPoints && forgedPointsDay.equals(dailyPoints.day) ? dailyPoints.points : 0,
    forgedPointsDay,
    learnedRecipeIds: saved?.learnedRecipeIds ?? [],
    orders:
      saved?.orders?.map(({ startedAt, ...order }) => ({ ...order, startedAt: Temporal.Instant.from(startedAt) })) ??
      [],
  };
};

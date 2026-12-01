import type { ForgeProgress } from "#src/models/forging/ForgeProgress";

// The forge points counted toward the game day given: the progress's points while its day is that day, and none once
// The day has reset
export const readForgedPointsToday = (progress: ForgeProgress, gameDay: Temporal.PlainDate): number =>
  progress.forgedPointsDay.equals(gameDay) ? progress.forgedPoints : 0;

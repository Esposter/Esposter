import type { AchievementEvent } from "#src/models/achievement/AchievementEvent";
import type { RegionCityIds } from "#src/models/leyLine/RegionCityIds";
import type { RegionId } from "#src/models/shared/RegionId";

import { AchievementEventKind } from "#src/models/achievement/AchievementEventKind";

// The achievement event of a region's statue level rising, its quantity the level reached and its target the city the
// Joined city table names the region by. A level that does not rise, and a region the table names no city for, emit
// Nothing
export const computeStatueLevelEvents = (
  regionId: RegionId,
  previousLevel: number,
  level: number,
  regionCityIds: RegionCityIds,
): AchievementEvent[] => {
  const cityId = regionCityIds[regionId];
  if (!cityId || level <= previousLevel) return [];
  return [{ kind: AchievementEventKind.StatueLevelReached, quantity: level, targetId: String(cityId) }];
};

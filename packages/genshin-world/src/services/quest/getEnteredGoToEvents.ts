import type { QuestEvent } from "#src/models/quest/QuestEvent";
import type { RegionData } from "#src/models/world/RegionData";
import type { GroundPoint } from "genshin-engine";

import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { checkIsGoToReached } from "#src/services/quest/checkIsGoToReached";

// A visit begins on crossing the radius or when a newly loaded region first places it around the player.
export const getEnteredGoToEvents = (
  regions: ReadonlySet<RegionData>,
  from: GroundPoint | undefined,
  to: GroundPoint,
  previousRegions: ReadonlySet<RegionData>,
): QuestEvent[] => {
  const events: QuestEvent[] = [];
  for (const region of regions) {
    const wasLoaded = previousRegions.has(region);
    for (const goToPlace of region.goToPlaces)
      if (checkIsGoToReached(goToPlace, to) && (!wasLoaded || !from || !checkIsGoToReached(goToPlace, from)))
        events.push({ kind: QuestObjectiveKind.GoTo, targetId: goToPlace.id });
  }
  return events;
};

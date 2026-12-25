import type { AttributeLine } from "#src/models/character/AttributeLine";
import type { RegionId } from "#src/models/shared/RegionId";

import { ELEMENTS_HELD_BEFORE_HOMECOMING } from "#src/services/statue/constants";
import { ElementBonusLineMap } from "#src/services/statue/ElementBonusLineMap";
import { RegionIdTravelerElementMap } from "#src/services/statue/RegionIdTravelerElementMap";

// The bonus line of each element the Traveler holds once Welkin Moon's Homecoming is done: Anemo and Pyro, and each
// Element of the statues among the regions it resonated with. None before the quest is done
export const getTravelerElementBonusLines = (
  resonatedRegionIds: RegionId[],
  isHomecomingDone: boolean,
): AttributeLine[] => {
  if (!isHomecomingDone) return [];
  const elements = new Set([
    ...ELEMENTS_HELD_BEFORE_HOMECOMING,
    ...resonatedRegionIds.flatMap((regionId) => RegionIdTravelerElementMap[regionId] ?? []),
  ]);
  return Array.from(elements, (element) => ElementBonusLineMap[element]);
};

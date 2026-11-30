import type { GcgSideState } from "#src/models/gcg/GcgSideState";
import type { GcgZoneCard } from "#src/models/gcg/GcgZoneCard";

import { SCORPOCALYPSE_ID } from "#src/services/gcg/cards/constants";

// The Scorpocalypse a side's active character holds, whose counter marks that Burning Assault defeated an opposing
// Character
export const findActiveScorpocalypse = (side: GcgSideState): GcgZoneCard | undefined =>
  side.characters.at(side.activeIndex)?.equipments.find(({ cardId }) => cardId === SCORPOCALYPSE_ID);

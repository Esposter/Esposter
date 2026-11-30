import type { GcgSideState } from "#src/models/gcg/GcgSideState";
import type { GcgZoneCard } from "#src/models/gcg/GcgZoneCard";

import { SCORPION_BLESSING_ID } from "#src/services/gcg/cards/constants";

export const findScorpionBlessing = (side: GcgSideState): GcgZoneCard | undefined =>
  side.onstages.find(({ cardId }) => cardId === SCORPION_BLESSING_ID);

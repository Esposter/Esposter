import type { GcgCharacterState } from "#src/models/gcg/GcgCharacterState";

import { SUPERLATIVE_SUPERSTRENGTH_ID } from "#src/services/gcg/cards/constants";
import { superlativeSuperstrength } from "#src/services/gcg/cards/superlativeSuperstrength";
import { placeGcgZoneCard } from "#src/services/gcg/effects/placeGcgZoneCard";

// Attaches a Superlative Superstrength to a character: one more usage on the one she has, up to its most
export const attachSuperlativeSuperstrength = (character: GcgCharacterState): void => {
  placeGcgZoneCard(character.statuses, SUPERLATIVE_SUPERSTRENGTH_ID, superlativeSuperstrength);
};

import type { GcgCharacterState } from "#src/models/gcg/GcgCharacterState";

import { aegisOfAbyssalFlame } from "#src/services/gcg/cards/aegisOfAbyssalFlame";
import { AEGIS_OF_ABYSSAL_FLAME_ID } from "#src/services/gcg/cards/constants";
import { addGcgShield } from "#src/services/gcg/effects/addGcgShield";
import { placeGcgZoneCard } from "#src/services/gcg/effects/placeGcgZoneCard";

const AEGIS_SHIELD_POINTS = 2;
// Gives a character the Aegis of Abyssal Flame: its shield points, up to the shield limit, and the state
export const attachGcgAegisOfAbyssalFlame = (character: GcgCharacterState): void => {
  addGcgShield(character, AEGIS_SHIELD_POINTS);
  placeGcgZoneCard(character.statuses, AEGIS_OF_ABYSSAL_FLAME_ID, aegisOfAbyssalFlame);
};

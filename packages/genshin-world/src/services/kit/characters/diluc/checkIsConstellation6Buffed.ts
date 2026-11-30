import type { KitEffect } from "#src/models/kit/KitEffect";

import { CONSTELLATION_6_ATTACK_STATUS_ID } from "#src/services/kit/characters/diluc/constants";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";

// Constellation 6's bonus to a normal attack that is buffed, as its status runs for the attack
export const checkIsConstellation6Buffed = (characterId: number, effects: readonly KitEffect[]): boolean =>
  checkIsKitStatusActive(effects, characterId, CONSTELLATION_6_ATTACK_STATUS_ID);

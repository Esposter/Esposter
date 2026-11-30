import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitStrike } from "#src/models/kit/KitStrike";

import {
  CONSTELLATION_6_ATTACK_TAGS,
  CONSTELLATION_6_STATUS_ID,
} from "#src/services/kit/characters/arlecchino/constants";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";

// Whether a strike is one Constellation 6's CRIT covers, while its status holds on the striker
export const checkIsConstellation6Strike = (strike: KitStrike, effects: readonly KitEffect[]): boolean =>
  strike.attackTag !== undefined &&
  CONSTELLATION_6_ATTACK_TAGS.has(strike.attackTag) &&
  checkIsKitStatusActive(effects, strike.combatant.characterId, CONSTELLATION_6_STATUS_ID);

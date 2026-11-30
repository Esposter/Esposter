import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { DAMAGE_BONUS_ATTRIBUTES } from "#src/services/combat/damage/constants";
import {
  CONSTELLATION_6_DAMAGE_BONUS,
  CONSTELLATION_6_SECONDS,
  CONSTELLATION_6_SOURCE,
} from "#src/services/kit/characters/iansan/constants";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";

// Constellation 6's Extreme Force, as gcsim's c6OnOverflow gives it: the active character takes 25% DMG Bonus on every
// Element and the Physical DMG Bonus for 3 seconds, the overflow that set it off on the restore tick, given to the
// Field character
export const addExtremeForce = (kitEffectState: KitEffectState, fieldCharacterId: number): void => {
  for (const attribute of DAMAGE_BONUS_ATTRIBUTES)
    buffKitMember(kitEffectState, fieldCharacterId, {
      amount: CONSTELLATION_6_DAMAGE_BONUS,
      attribute,
      secondsRemaining: CONSTELLATION_6_SECONDS,
      source: CONSTELLATION_6_SOURCE,
    });
};

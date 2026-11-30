import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { Attribute } from "#src/models/character/Attribute";
import {
  CONSTELLATION_6_CRITICAL_RATE,
  CONSTELLATION_6_SECONDS,
  CONSTELLATION_6_SOURCE,
} from "#src/services/kit/characters/huTao/constants";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";

// Constellation 6's CRIT Rate on Hu Tao, for 10 seconds
export const buffConstellation6CriticalRate = (kitEffectState: KitEffectState, characterId: number): void => {
  buffKitMember(kitEffectState, characterId, {
    amount: CONSTELLATION_6_CRITICAL_RATE,
    attribute: Attribute.CriticalRate,
    secondsRemaining: CONSTELLATION_6_SECONDS,
    source: CONSTELLATION_6_SOURCE,
  });
};

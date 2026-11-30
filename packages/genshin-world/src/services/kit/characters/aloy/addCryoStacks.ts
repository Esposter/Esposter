import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { Attribute } from "#src/models/character/Attribute";
import {
  ASCENSION_4_CRYO_SHARE_PER_STACK,
  ASCENSION_4_MAX_STACKS,
  ASCENSION_4_SOURCE,
} from "#src/services/kit/characters/aloy/constants";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";

// Aloy's Cryo DMG Bonus at a count of Ascension 4 stacks, as one buff restarted with each stack, so it ends with
// Rushing Ice
export const addCryoStacks = (
  kitEffectState: KitEffectState,
  characterId: number,
  stacks: number,
  secondsRemaining: number,
): void => {
  buffKitMember(kitEffectState, characterId, {
    amount: Math.min(stacks, ASCENSION_4_MAX_STACKS) * ASCENSION_4_CRYO_SHARE_PER_STACK,
    attribute: Attribute.CryoDamageBonus,
    secondsRemaining,
    source: ASCENSION_4_SOURCE,
  });
};

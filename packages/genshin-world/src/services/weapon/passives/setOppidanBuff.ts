import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { Attribute } from "#src/models/character/Attribute";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { OPPIDAN_AMBUSH_SOURCE } from "#src/services/weapon/passives/constants";

// The buff's amount is set as the rise or the fall moves it.
// A buff of the same attribute and source restarts in place
export const setOppidanBuff = (kitEffectState: KitEffectState, characterId: number, amount: number): void => {
  buffKitMember(kitEffectState, characterId, {
    amount,
    attribute: Attribute.AllDamageBonus,
    secondsRemaining: Number.POSITIVE_INFINITY,
    source: OPPIDAN_AMBUSH_SOURCE,
  });
};

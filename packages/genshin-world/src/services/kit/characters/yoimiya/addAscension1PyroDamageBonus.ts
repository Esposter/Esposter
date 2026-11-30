import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { Attribute } from "#src/models/character/Attribute";
import {
  ASCENSION_1_PYRO_DAMAGE_BONUS_PER_STACK,
  ASCENSION_1_SECONDS,
  ASCENSION_1_STACK_CAP,
  ASCENSION_1_STATUS_ID,
} from "#src/services/kit/characters/yoimiya/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

// Adds a Blazing Arrow to Ascension 1's count, which restarts with its status, and sets the Pyro DMG Bonus it gives
export const addAscension1PyroDamageBonus = (kitEffectState: KitEffectState, characterId: number): void => {
  const stacks = Math.min(
    ASCENSION_1_STACK_CAP,
    (findKitStatus(kitEffectState.effects, characterId, ASCENSION_1_STATUS_ID)?.stacks ?? 0) + 1,
  );
  addKitStatus(kitEffectState, characterId, {
    id: ASCENSION_1_STATUS_ID,
    secondsRemaining: ASCENSION_1_SECONDS,
    stacks,
  });
  buffKitMember(kitEffectState, characterId, {
    amount: stacks * ASCENSION_1_PYRO_DAMAGE_BONUS_PER_STACK,
    attribute: Attribute.PyroDamageBonus,
    secondsRemaining: ASCENSION_1_SECONDS,
    source: ASCENSION_1_STATUS_ID,
  });
};

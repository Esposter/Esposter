import type { KitContext } from "#src/models/kit/KitContext";

import { ASCENSION_4_COUNT_STATUS_ID } from "#src/services/kit/characters/noelle/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";

// Sets Ascension 4's count back to none, as a fourth attack and a skill both do
export const resetAscension4Count = (kitEffectState: KitContext["kitEffectState"], characterId: number): void => {
  addKitStatus(kitEffectState, characterId, {
    id: ASCENSION_4_COUNT_STATUS_ID,
    secondsRemaining: Number.POSITIVE_INFINITY,
    stacks: 0,
  });
};

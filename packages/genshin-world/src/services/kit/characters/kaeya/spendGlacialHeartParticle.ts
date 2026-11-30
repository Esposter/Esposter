import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { GLACIAL_HEART_HOLD_ID } from "#src/services/kit/characters/kaeya/constants";
import { checkIsKitHold } from "#src/services/kit/effects/checkIsKitHold";

// Spends the first of the use's holds that is left, and returns whether one was left to spend
export const spendGlacialHeartParticle = (kitEffectState: KitEffectState, characterId: number): boolean => {
  for (const effect of kitEffectState.effects)
    if (checkIsKitHold(effect, characterId, GLACIAL_HEART_HOLD_ID)) {
      effect.secondsRemaining = 0;
      return true;
    }
  return false;
};

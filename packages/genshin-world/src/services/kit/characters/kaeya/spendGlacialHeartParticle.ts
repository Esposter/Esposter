import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { GLACIAL_HEART_HOLD_ID } from "#src/services/kit/characters/kaeya/constants";
import { checkIsKitHold } from "#src/services/kit/effects/checkIsKitHold";

// Spends the first of the use's holds that is left
export const spendGlacialHeartParticle = (kitEffectState: KitEffectState, characterId: number): void => {
  for (const effect of kitEffectState.effects)
    if (checkIsKitHold(effect, characterId, GLACIAL_HEART_HOLD_ID)) {
      effect.secondsRemaining = 0;
      return;
    }
};

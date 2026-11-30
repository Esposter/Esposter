import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { GLACIAL_HEART_HOLD_ID, GLACIAL_HEART_MAX_PARTICLES } from "#src/services/kit/characters/kaeya/constants";
import { addKitHold } from "#src/services/kit/effects/addKitHold";
import { releaseKitHolds } from "#src/services/kit/effects/releaseKitHolds";

// A use of Frostgnaw sets two holds of Glacial Heart, each spent by an opponent it freezes, and they run as long as the
// Skill's action does, so every hit of the use can spend one
export const startGlacialHeartParticles = (
  kitEffectState: KitEffectState,
  characterId: number,
  seconds: number,
): void => {
  releaseKitHolds(kitEffectState, characterId, GLACIAL_HEART_HOLD_ID);
  for (let index = 0; index < GLACIAL_HEART_MAX_PARTICLES; index++)
    addKitHold(kitEffectState, characterId, {
      id: GLACIAL_HEART_HOLD_ID,
      maximum: GLACIAL_HEART_MAX_PARTICLES,
      seconds,
    });
};

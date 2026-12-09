import type { KitEffectState } from "#src/models/kit/KitEffectState";

import {
  PRECISE_MOVEMENT_ARMED_ID,
  PRECISE_MOVEMENT_ARMED_POINTS,
  PRECISE_MOVEMENT_ID,
  PRECISE_MOVEMENT_POINTS,
} from "#src/services/kit/characters/iansan/constants";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// The points a second's restore gives her, as gcsim's a1Points reads them: the armed four once, else one a second
export const restorePreciseMovementPoints = (kitEffectState: KitEffectState, characterId: number): number => {
  if (!checkIsKitStatusActive(kitEffectState.effects, characterId, PRECISE_MOVEMENT_ID)) return 0;
  if (!checkIsKitStatusActive(kitEffectState.effects, characterId, PRECISE_MOVEMENT_ARMED_ID))
    return PRECISE_MOVEMENT_POINTS;
  removeKitEffects(
    kitEffectState,
    (effect) =>
      effect.kind === KitEffectKind.Status &&
      effect.characterId === characterId &&
      effect.id === PRECISE_MOVEMENT_ARMED_ID,
  );
  return PRECISE_MOVEMENT_ARMED_POINTS;
};

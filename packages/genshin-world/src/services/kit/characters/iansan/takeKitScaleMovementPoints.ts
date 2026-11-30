import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { KINETIC_ENERGY_SCALE_ID, METRES_PER_MOVEMENT_POINT } from "#src/services/kit/characters/iansan/constants";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

// The points the movement the Kinetic Energy Scale logged gives over the last second, which the Scale then forgets
export const takeKitScaleMovementPoints = (kitEffectState: KitEffectState, characterId: number): number => {
  const scale = findKitStatus(kitEffectState.effects, characterId, KINETIC_ENERGY_SCALE_ID);
  if (!scale) return 0;
  const movement = scale.stacks ?? 0;
  scale.stacks = 0;
  return movement / METRES_PER_MOVEMENT_POINT;
};

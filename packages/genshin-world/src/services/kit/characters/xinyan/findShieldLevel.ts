import type { KitEffect } from "#src/models/kit/KitEffect";

import { SHIELD_LEVEL_ONE, SHIELD_LEVEL_STATUS_ID } from "#src/services/kit/characters/xinyan/constants";
import { checkIsKitShieldLive } from "#src/services/kit/effects/checkIsKitShieldLive";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

// The shield a character holds on the team and the level it stands at, zero without a live one. The level is a status
// Beside the shield, lasting as long as it, so a shield that breaks or runs out takes its level with it
export const findShieldLevel = (effects: readonly KitEffect[], characterId: number): number => {
  if (!effects.some((effect) => checkIsKitShieldLive(effect) && effect.characterId === characterId)) return 0;
  return findKitStatus(effects, characterId, SHIELD_LEVEL_STATUS_ID)?.stacks ?? SHIELD_LEVEL_ONE;
};

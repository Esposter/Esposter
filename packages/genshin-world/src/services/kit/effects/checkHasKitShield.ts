import type { KitEffect } from "#src/models/kit/KitEffect";

import { checkIsKitShieldLive } from "#src/services/kit/effects/checkIsKitShieldLive";

// Whether a shield of a character's is live on the team, whichever member it protects on the field
export const checkHasKitShield = (effects: readonly KitEffect[], characterId: number): boolean =>
  effects.some((effect) => checkIsKitShieldLive(effect) && effect.characterId === characterId);

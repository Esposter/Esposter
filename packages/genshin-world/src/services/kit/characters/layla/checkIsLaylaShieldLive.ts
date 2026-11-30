import type { KitEffect } from "#src/models/kit/KitEffect";

import { checkIsKitShieldLive } from "#src/services/kit/effects/checkIsKitShieldLive";

// Whether Layla's shield holds on the team, the one her skill sets, which the Night Stars need
export const checkIsLaylaShieldLive = (effects: readonly KitEffect[], characterId: number): boolean =>
  effects.some((effect) => checkIsKitShieldLive(effect) && effect.characterId === characterId);

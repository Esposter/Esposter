import type { KitEffect } from "#src/models/kit/KitEffect";

import { LAYLA_CHARACTER_ID } from "#src/services/kit/characters/layla/constants";
import { checkIsKitShieldLive } from "#src/services/kit/effects/checkIsKitShieldLive";

// Whether Layla's shield holds on the team, the one her skill sets, which the Night Stars need
export const checkIsLaylaShieldLive = (effects: readonly KitEffect[]): boolean =>
  effects.some((effect) => checkIsKitShieldLive(effect) && effect.characterId === LAYLA_CHARACTER_ID);

import type { KitEffect } from "#src/models/kit/KitEffect";

import { checkIsJadeBuff } from "#src/services/weapon/passives/checkIsJadeBuff";

// Whether any of a character's Jade Circulation buffs is among the team's effects
export const checkHasJadeBuffs = (effects: readonly KitEffect[], characterId: number): boolean =>
  effects.some((effect) => checkIsJadeBuff(effect, characterId));

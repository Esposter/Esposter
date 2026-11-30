import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitStrike } from "#src/models/kit/KitStrike";

import { LAYLA_DAWN_STAR_ID } from "#src/services/kit/characters/layla/constants";
import { checkIsNormalOrChargedAttack } from "#src/services/kit/checkIsNormalOrChargedAttack";
import { createMaxHealthScaledBonus } from "#src/services/kit/createMaxHealthScaledBonus";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";

const CONSTELLATION_4_MAX_HEALTH_SHARE = 0.05;

// The flat damage a Normal or Charged Attack adds while its striker carries Dawn Star, priced off Layla's Max HP
// Her own kit reads it for her strikes, and each member's kit for its own
export const getDawnStarBonus = (
  layla: Combatant,
  { attackTag, combatant }: KitStrike,
  effects: readonly KitEffect[],
): number =>
  checkIsNormalOrChargedAttack(attackTag) && checkIsKitStatusActive(effects, combatant.characterId, LAYLA_DAWN_STAR_ID)
    ? createMaxHealthScaledBonus(CONSTELLATION_4_MAX_HEALTH_SHARE)(layla)
    : 0;

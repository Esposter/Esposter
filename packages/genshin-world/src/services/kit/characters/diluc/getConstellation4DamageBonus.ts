import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitStrike } from "#src/models/kit/KitStrike";

import { AttackTag } from "#src/models/combat/AttackTag";
import { CONSTELLATION_4_DAMAGE_BONUS, CONSTELLATION_4_STATUS_ID } from "#src/services/kit/characters/diluc/constants";
import { CONSTELLATION_4 } from "#src/services/kit/constants";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

// Constellation 4's bonus, as the status a follow-up press leaves on Diluc runs, for his skill's strikes
export const getConstellation4DamageBonus = (
  { attackTag, combatant }: KitStrike,
  effects: readonly KitEffect[],
): number =>
  combatant.constellationCount >= CONSTELLATION_4 &&
  attackTag === AttackTag.ElementalSkill &&
  checkIsKitStatusActive(effects, combatant.characterId, CONSTELLATION_4_STATUS_ID) &&
  findKitStatus(effects, combatant.characterId, CONSTELLATION_4_STATUS_ID)?.stacks === 1
    ? CONSTELLATION_4_DAMAGE_BONUS
    : 0;

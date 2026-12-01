import type { Enemy } from "#src/models/enemy/Enemy";
import type { Combatant } from "#src/models/kit/Combatant";

import { AuraType } from "#src/models/combat/AuraType";
import { ASCENSION_4_ATTACK_SHARE, ASCENSION_4_DAMAGE_BONUS_CAP } from "#src/services/kit/characters/emilie/constants";
import { ASCENSION_4 } from "#src/services/kit/constants";

// The DMG Bonus Ascension 4 adds to a strike of Emilie's that lands on an enemy Burning, read from her total ATK
export const getAscension4DamageBonus = (combatant: Combatant, enemy: Enemy): number =>
  combatant.ascension >= ASCENSION_4 && enemy.elementalState.auraTypeAuraMap.has(AuraType.Burning)
    ? Math.min((combatant.attributes.attack / 1000) * ASCENSION_4_ATTACK_SHARE, ASCENSION_4_DAMAGE_BONUS_CAP)
    : 0;

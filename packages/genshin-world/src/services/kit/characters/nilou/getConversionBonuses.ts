import type { Combatant } from "#src/models/kit/Combatant";

import { Attribute } from "#src/models/character/Attribute";
import {
  CONSTELLATION_6_CRIT_DAMAGE_MAX,
  CONSTELLATION_6_CRIT_DAMAGE_PER_MAX_HEALTH,
  CONSTELLATION_6_CRIT_RATE_MAX,
  CONSTELLATION_6_CRIT_RATE_PER_MAX_HEALTH,
} from "#src/services/kit/characters/nilou/constants";
import { CONSTELLATION_6 } from "#src/services/kit/constants";

// Constellation 6 is a stat converted from her Max HP, read from the buffed Max HP in the conversion phase
export const getConversionBonuses = (combatant: Combatant): { amount: number; attribute: Attribute }[] =>
  combatant.constellationCount < CONSTELLATION_6
    ? []
    : [
        {
          amount: Math.min(
            CONSTELLATION_6_CRIT_RATE_MAX,
            combatant.attributes.maxHealth * CONSTELLATION_6_CRIT_RATE_PER_MAX_HEALTH,
          ),
          attribute: Attribute.CriticalRate,
        },
        {
          amount: Math.min(
            CONSTELLATION_6_CRIT_DAMAGE_MAX,
            combatant.attributes.maxHealth * CONSTELLATION_6_CRIT_DAMAGE_PER_MAX_HEALTH,
          ),
          attribute: Attribute.CriticalDamage,
        },
      ];

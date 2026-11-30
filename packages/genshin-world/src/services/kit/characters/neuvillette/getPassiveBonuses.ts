import type { Combatant } from "#src/models/kit/Combatant";

import { Attribute } from "#src/models/character/Attribute";
import {
  ASCENSION_4_HEALTH_SHARE_FLOOR,
  ASCENSION_4_HYDRO_DAMAGE_BONUS_MAX,
  ASCENSION_4_HYDRO_DAMAGE_BONUS_PER_HEALTH_SHARE,
} from "#src/services/kit/characters/neuvillette/constants";

// Ascension 4's Hydro DMG Bonus, read from the character's HP as a share of its Max HP, as a passive bonus is priced
export const getPassiveBonuses = (
  combatant: Combatant,
  healthShare: number,
  minimumAscension: number,
): { amount: number; attribute: Attribute }[] =>
  combatant.ascension < minimumAscension
    ? []
    : [
        {
          amount: Math.min(
            ASCENSION_4_HYDRO_DAMAGE_BONUS_MAX,
            Math.max(
              0,
              (healthShare - ASCENSION_4_HEALTH_SHARE_FLOOR) * ASCENSION_4_HYDRO_DAMAGE_BONUS_PER_HEALTH_SHARE,
            ),
          ),
          attribute: Attribute.HydroDamageBonus,
        },
      ];

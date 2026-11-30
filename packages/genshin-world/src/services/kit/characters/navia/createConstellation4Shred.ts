import type { EnemyStatus } from "#src/models/enemy/EnemyStatus";
import type { Combatant } from "#src/models/kit/Combatant";

import { Element } from "#src/models/shared/Element";
import {
  CONSTELLATION_4_GEO_RESISTANCE_REDUCTION,
  CONSTELLATION_4_SECONDS,
  CONSTELLATION_4_STATUS_ID,
} from "#src/services/kit/characters/navia/constants";

// Constellation 4's Geo RES cut, given the enemy's striker, from its Constellation count and the one it needs
export const createConstellation4Shred = (
  combatant: Combatant,
  minimumConstellation: number,
): EnemyStatus | undefined =>
  combatant.constellationCount < minimumConstellation
    ? undefined
    : {
        damageTakenBonus: 0,
        id: CONSTELLATION_4_STATUS_ID,
        resistanceReduction: { [Element.Geo]: CONSTELLATION_4_GEO_RESISTANCE_REDUCTION },
        secondsRemaining: CONSTELLATION_4_SECONDS,
      };

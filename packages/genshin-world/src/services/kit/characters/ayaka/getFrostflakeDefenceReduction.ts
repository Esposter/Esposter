import type { EnemyStatus } from "#src/models/enemy/EnemyStatus";
import type { Combatant } from "#src/models/kit/Combatant";

import {
  CONSTELLATION_4_DEFENCE_REDUCTION,
  CONSTELLATION_4_SECONDS,
  CONSTELLATION_4_STATUS_ID,
} from "#src/services/kit/characters/ayaka/constants";
import { CONSTELLATION_4 } from "#src/services/kit/constants";

// Constellation 4's DEF cut, on each storm hit that deals an enemy damage, is applied once that damage lands,
// As gcsim's callback does
export const getFrostflakeDefenceReduction = ({ constellationCount }: Combatant): EnemyStatus | undefined =>
  constellationCount >= CONSTELLATION_4
    ? {
        damageTakenBonus: 0,
        defenseReduction: CONSTELLATION_4_DEFENCE_REDUCTION,
        id: CONSTELLATION_4_STATUS_ID,
        secondsRemaining: CONSTELLATION_4_SECONDS,
      }
    : undefined;

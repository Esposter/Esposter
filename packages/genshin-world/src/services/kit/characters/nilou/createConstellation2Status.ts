import type { EnemyStatus } from "#src/models/enemy/EnemyStatus";
import type { Element } from "#src/models/shared/Element";

import { CONSTELLATION_2_RES_REDUCTION, CONSTELLATION_2_SECONDS } from "#src/services/kit/characters/nilou/constants";

// The RES Constellation 2 takes off an enemy, for its seconds
export const createConstellation2Status = (id: string, element: Element): EnemyStatus => ({
  damageTakenBonus: 0,
  id,
  resistanceReduction: { [element]: CONSTELLATION_2_RES_REDUCTION },
  secondsRemaining: CONSTELLATION_2_SECONDS,
});

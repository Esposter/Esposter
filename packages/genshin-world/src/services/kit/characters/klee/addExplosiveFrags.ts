import type { Enemy } from "#src/models/enemy/Enemy";
import type { KitStrike } from "#src/models/kit/KitStrike";

import { addEnemyStatus } from "#src/services/enemy/addEnemyStatus";
import {
  EXPLOSIVE_FRAGS_CONSTELLATION,
  EXPLOSIVE_FRAGS_DEFENSE_REDUCTION,
  EXPLOSIVE_FRAGS_ID,
  EXPLOSIVE_FRAGS_SECONDS,
} from "#src/services/kit/characters/klee/constants";

// Explosive Frags' DEF cut on an enemy a mine strikes, from Constellation 2, as the status refreshes rather than stacks
export const addExplosiveFrags = ({ combatant }: KitStrike, enemy: Enemy): void => {
  if (combatant.constellationCount < EXPLOSIVE_FRAGS_CONSTELLATION) return;
  addEnemyStatus(enemy, {
    damageTakenBonus: 0,
    defenseReduction: EXPLOSIVE_FRAGS_DEFENSE_REDUCTION,
    id: EXPLOSIVE_FRAGS_ID,
    secondsRemaining: EXPLOSIVE_FRAGS_SECONDS,
  });
};

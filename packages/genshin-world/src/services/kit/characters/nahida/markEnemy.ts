import type { Enemy } from "#src/models/enemy/Enemy";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitStrike } from "#src/models/kit/KitStrike";

import { addEnemyStatus } from "#src/services/enemy/addEnemyStatus";
import {
  SEEDS_OF_SKANDHA_CAST_STATUS_ID,
  SEEDS_OF_SKANDHA_LIMIT,
  SEEDS_OF_SKANDHA_SECONDS,
  SEEDS_OF_SKANDHA_STATUS_ID,
} from "#src/services/kit/characters/nahida/constants";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

// Marks an enemy a press or a full hold strikes while the cast has marks left to give, each strike counting, marked or
// Not
export const markEnemy = ({ kitEffectState }: KitContext, { combatant }: KitStrike, enemy?: Enemy): void => {
  const cast = findKitStatus(kitEffectState.effects, combatant.characterId, SEEDS_OF_SKANDHA_CAST_STATUS_ID);
  if (!enemy || !cast || (cast.stacks ?? 0) >= SEEDS_OF_SKANDHA_LIMIT) return;
  cast.stacks = (cast.stacks ?? 0) + 1;
  addEnemyStatus(enemy, {
    damageTakenBonus: 0,
    id: SEEDS_OF_SKANDHA_STATUS_ID,
    secondsRemaining: SEEDS_OF_SKANDHA_SECONDS,
  });
};

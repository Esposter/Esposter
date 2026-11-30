import type { Enemy } from "#src/models/enemy/Enemy";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitHit } from "#src/models/kit/KitHit";

import { addEnemyStatus } from "#src/services/enemy/addEnemyStatus";
import { checkHasPunishmentEdit } from "#src/services/kit/characters/ineffa/checkHasPunishmentEdit";
import {
  PUNISHMENT_EDIT_DELAY_SECONDS,
  PUNISHMENT_EDIT_STATUS_ID,
} from "#src/services/kit/characters/ineffa/constants";
import { firePunishmentEdit } from "#src/services/kit/characters/ineffa/firePunishmentEdit";
import { SUMMON_LINGER_SECONDS } from "#src/services/kit/constants";
import { scheduleKitTask } from "#src/services/kit/effects/scheduleKitTask";

// Marks the enemy the burst hits first, for its Punishment Edit. The mark outlasts the task that fires it by the summon
// Linger, so the task still finds it, and the task fires the hit only if the mark is still on the enemy
export const markPunishmentEdit = (context: KitContext, combatant: Combatant, enemy: Enemy, hit: KitHit): void => {
  addEnemyStatus(enemy, {
    damageTakenBonus: 0,
    id: PUNISHMENT_EDIT_STATUS_ID,
    secondsRemaining: PUNISHMENT_EDIT_DELAY_SECONDS + SUMMON_LINGER_SECONDS,
  });
  scheduleKitTask(context.kitEffectState, combatant.characterId, PUNISHMENT_EDIT_DELAY_SECONDS, (tickContext) => {
    for (const marked of tickContext.enemyMap.values())
      if (checkHasPunishmentEdit(marked)) firePunishmentEdit(tickContext, combatant, marked, hit);
  });
};

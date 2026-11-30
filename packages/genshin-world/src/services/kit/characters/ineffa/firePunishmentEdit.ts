import type { Enemy } from "#src/models/enemy/Enemy";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitHit } from "#src/models/kit/KitHit";

import { PUNISHMENT_EDIT_RADIUS, PUNISHMENT_EDIT_STATUS_ID } from "#src/services/kit/characters/ineffa/constants";
import { queueKitPassiveHit } from "#src/services/kit/queueKitPassiveHit";

// Takes the mark off an enemy and queues its Punishment Edit on it, and on the enemies its radius reaches about it
export const firePunishmentEdit = (context: KitContext, combatant: Combatant, enemy: Enemy, hit: KitHit): void => {
  enemy.statuses = enemy.statuses.filter(({ id }) => id !== PUNISHMENT_EDIT_STATUS_ID);
  queueKitPassiveHit(context, combatant, hit, enemy, {
    offset: { x: 0, z: 0 },
    shape: { kind: "circle", radius: PUNISHMENT_EDIT_RADIUS },
  });
};

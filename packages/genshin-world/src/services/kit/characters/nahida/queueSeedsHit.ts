import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitHit } from "#src/models/kit/KitHit";

import { checkHasSeeds } from "#src/services/kit/characters/nahida/checkHasSeeds";
import { queueKitPassiveHit } from "#src/services/kit/queueKitPassiveHit";

// Queues a hit of Nahida's on each enemy that carries her marks, as Tri-Karma Purification and Karmic Oblivion both
// Strike them
export const queueSeedsHit = (context: KitContext, combatant: Combatant, hit: KitHit): void => {
  for (const enemy of context.enemyMap.values())
    if (checkHasSeeds(enemy)) queueKitPassiveHit(context, combatant, hit, enemy);
};

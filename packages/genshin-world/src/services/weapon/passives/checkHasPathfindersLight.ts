import type { KitEffect } from "#src/models/kit/KitEffect";

import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { PATHFINDERS_LIGHT_ID } from "#src/services/weapon/passives/constants";

export const checkHasPathfindersLight = (effects: readonly KitEffect[], characterId: number): boolean =>
  checkIsKitStatusActive(effects, characterId, PATHFINDERS_LIGHT_ID);

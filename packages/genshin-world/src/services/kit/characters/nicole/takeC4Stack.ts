import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitEnemyHitEvent } from "#src/models/kit/KitEnemyHitEvent";

import { CONSTELLATION_4_ID } from "#src/services/kit/characters/nicole/constants";
import { getC4Stacks } from "#src/services/kit/characters/nicole/getC4Stacks";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

// Takes the stack a hit landed by its striker spends, as the hit lands on an enemy
export const takeC4Stack = (effects: readonly KitEffect[], event: KitEnemyHitEvent): void => {
  if (getC4Stacks(effects, event.striker.characterId, event.attackTag) === 0) return;
  const status = findKitStatus(effects, event.striker.characterId, CONSTELLATION_4_ID);
  if (status) status.stacks = (status.stacks ?? 0) - 1;
};

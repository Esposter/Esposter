import type { Enemy } from "#src/models/enemy/Enemy";
import type { KitEffect } from "#src/models/kit/KitEffect";

import { OMEN_STATUS_ID } from "#src/services/kit/characters/mona/constants";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Whether an enemy is under the Omen, or under the bubble that will leave it
export const checkIsOmened = (enemy: Enemy, effects: readonly KitEffect[]): boolean =>
  enemy.statuses.some(({ id }) => id === OMEN_STATUS_ID) ||
  effects.some((effect) => effect.kind === KitEffectKind.Bubble && effect.enemy === enemy && !effect.isBurst);

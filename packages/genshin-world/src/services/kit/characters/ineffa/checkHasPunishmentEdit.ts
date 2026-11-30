import type { Enemy } from "#src/models/enemy/Enemy";

import { PUNISHMENT_EDIT_STATUS_ID } from "#src/services/kit/characters/ineffa/constants";

// Whether an enemy carries Ineffa's Punishment Edit mark
export const checkHasPunishmentEdit = (enemy: Enemy): boolean =>
  enemy.statuses.some(({ id }) => id === PUNISHMENT_EDIT_STATUS_ID);

import type { Enemy } from "#src/models/enemy/Enemy";

import { checkIsEnemyEngaged } from "#src/services/enemy/checkIsEnemyEngaged";

export const checkIsAnyAggravated = (enemies: Iterable<Enemy>): boolean => {
  for (const { state } of enemies) if (checkIsEnemyEngaged(state)) return true;
  return false;
};

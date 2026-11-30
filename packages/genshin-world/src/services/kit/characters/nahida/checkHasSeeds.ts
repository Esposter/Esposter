import type { Enemy } from "#src/models/enemy/Enemy";

import { SEEDS_OF_SKANDHA_STATUS_ID } from "#src/services/kit/characters/nahida/constants";

export const checkHasSeeds = (enemy: Enemy): boolean =>
  enemy.statuses.some(({ id }) => id === SEEDS_OF_SKANDHA_STATUS_ID);

import type { EnemyState } from "#src/models/enemy/EnemyState";

import { ENGAGED_ENEMY_STATES } from "#src/services/enemy/constants";

// Whether an enemy in the state is fighting, so its idle camp-mates are woken
export const checkIsEnemyEngaged = (state: EnemyState): boolean => ENGAGED_ENEMY_STATES.includes(state);

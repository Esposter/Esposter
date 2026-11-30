import type { Enemy } from "#src/models/enemy/Enemy";

import { EnemyFamilyWeakPointsMap } from "#src/services/enemy/EnemyFamilyWeakPointsMap";

// Whether the enemy's family has weak points the wiki states, which an aimed hit can take
export const checkHasEnemyWeakPoints = (enemy: Enemy): boolean =>
  EnemyFamilyWeakPointsMap[enemy.enemyFamily] !== undefined;

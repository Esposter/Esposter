import type { BossMove } from "#src/models/bosses/BossMove";
import type { Enemy } from "#src/models/enemy/Enemy";

import { EnemyState } from "#src/models/enemy/EnemyState";
import { checkIsBossMoveAvailable } from "#src/services/bosses/checkIsBossMoveAvailable";

// Starts the named move as the boss's next and readies it by clearing the attack cooldown, so the boss winds it up
// On its next step within attack range rather than at once. A name no move of the boss carries in its phase starts
// Nothing, so two moves sharing a name are told apart by phase, and a boss mid-move keeps the move it is making
// (PROVISIONAL)
export const startBossMove = (enemy: Enemy, moves: readonly BossMove[], moveName: string): boolean => {
  const moveIndex = moves.findIndex((move) => move.name === moveName && checkIsBossMoveAvailable(enemy, move));
  if (moveIndex === -1 || enemy.state !== EnemyState.Chase) return false;
  enemy.moveIndex = moveIndex;
  enemy.attackCooldownSeconds = 0;
  return true;
};

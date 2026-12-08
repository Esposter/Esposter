import type { BossMove } from "#src/models/bosses/BossMove";
import type { Enemy } from "#src/models/enemy/Enemy";

import { BossMovePhase } from "#src/models/bosses/BossMovePhase";

// Whether a boss makes the move in its current phase: a normal boss makes its moves with no phase or the normal phase,
// And an enraged one makes its enraged moves in place of those
export const checkIsBossMoveAvailable = (enemy: Enemy, move: BossMove): boolean =>
  move.phase === undefined || move.phase === (enemy.isEnraged ? BossMovePhase.Enraged : BossMovePhase.Normal);

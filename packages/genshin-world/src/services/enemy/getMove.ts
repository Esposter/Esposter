import type { BossMove } from "#src/models/bosses/BossMove";
import type { Enemy } from "#src/models/enemy/Enemy";

// The move a boss is winding up or recovering from, which a common enemy, having no moves, never has
export const getMove = (enemy: Enemy, moves: readonly BossMove[]): BossMove | undefined => moves[enemy.moveIndex];

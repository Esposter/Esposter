import type { BossMove } from "#src/models/bosses/BossMove";
import type { Enemy } from "#src/models/enemy/Enemy";

import { checkIsBossMoveAvailable } from "#src/services/bosses/checkIsBossMoveAvailable";

// The index of the first move the boss makes in its phase, reading the list on from the index given and wrapping round
// It. The index given is kept when no move is made in the phase, and the list must not be empty
export const computeAvailableMoveIndex = (enemy: Enemy, moves: readonly BossMove[], fromIndex: number): number => {
  for (let offset = 0; offset < moves.length; offset += 1) {
    const index = (fromIndex + offset) % moves.length;
    const move = moves[index];
    if (move && checkIsBossMoveAvailable(enemy, move)) return index;
  }
  return fromIndex % moves.length;
};

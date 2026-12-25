import type { GridEngineState } from "#src/internal/models/GridEngineState";
import type { Position } from "#src/models/Position";

import { checkIsSamePosition } from "#src/internal/services/checkIsSamePosition";

// A reservation blocks entry, but only a committed position presses a plate. A character in the doorway
// Does not change whether the gate itself is closed.
export const checkIsGateClosed = (state: GridEngineState, position: Position): boolean => {
  for (const { gate, plate } of state.pressureGates) {
    if (!checkIsSamePosition(gate, position)) continue;
    let isPressed = false;
    for (const character of state.characters.values())
      if (checkIsSamePosition(character.position, plate)) {
        isPressed = true;
        break;
      }
    if (!isPressed) return true;
  }
  return false;
};

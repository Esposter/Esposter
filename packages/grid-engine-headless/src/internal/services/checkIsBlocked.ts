import type { GridEngineState } from "#src/internal/models/GridEngineState";
import type { Position } from "#src/models/Position";

import { checkIsOccupying } from "#src/internal/services/checkIsOccupying";
import { checkIsSamePosition } from "#src/internal/services/checkIsSamePosition";

// A position blocks unless its tile is open. An absent tile and a position off the grid are not open, and nor is a tile
// A character holds
export const checkIsBlocked = (state: GridEngineState, position: Position): boolean => {
  if (state.tiles[position.y]?.[position.x] !== false) return true;
  const characters = [...state.characters.values()];
  if (characters.some((character) => checkIsOccupying(character, position))) return true;

  // A reservation blocks a tile, but only a committed position presses a plate.
  return state.pressureGates.some(
    ({ gate, plate }) =>
      checkIsSamePosition(gate, position) &&
      !characters.some((character) => checkIsSamePosition(character.position, plate)),
  );
};

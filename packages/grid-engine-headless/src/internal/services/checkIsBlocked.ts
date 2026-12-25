import type { GridEngineState } from "#src/internal/models/GridEngineState";
import type { Position } from "#src/models/Position";

import { checkIsGateClosed } from "#src/internal/services/checkIsGateClosed";
import { checkIsOccupying } from "#src/internal/services/checkIsOccupying";

export const checkIsBlocked = (state: GridEngineState, position: Position): boolean => {
  if (state.tiles[position.y]?.[position.x] !== false) return true;
  for (const character of state.characters.values()) if (checkIsOccupying(character, position)) return true;
  return checkIsGateClosed(state, position);
};

import type { GridEngineState } from "#src/internal/models/GridEngineState";
import type { GridEngineError } from "#src/models/GridEngineError";
import type { Result } from "neverthrow";

import { checkIsOutsideGrid } from "#src/internal/services/checkIsOutsideGrid";
import { checkIsSamePosition } from "#src/internal/services/checkIsSamePosition";
import { GridEngineErrorKind } from "#src/models/GridEngineErrorKind";
import { err, ok } from "neverthrow";

// A grid is one rectangle: at least one row, a first row with a tile in it, and every row as long as the first
export const checkIsGridValid = (
  tiles: GridEngineState["tiles"],
  pressureGates: GridEngineState["pressureGates"],
): Result<void, GridEngineError> => {
  const [firstRow] = tiles;
  if (firstRow === undefined || firstRow.length === 0 || tiles.some((row) => row.length !== firstRow.length))
    return err({ kind: GridEngineErrorKind.InvalidGrid });
  for (const { gate, plate } of pressureGates) {
    if (checkIsSamePosition(gate, plate)) return err({ kind: GridEngineErrorKind.InvalidGrid, position: gate });
    for (const position of [gate, plate])
      if (checkIsOutsideGrid(tiles, position) || tiles[position.y]?.[position.x] !== false)
        return err({ kind: GridEngineErrorKind.InvalidGrid, position });
  }
  return ok();
};

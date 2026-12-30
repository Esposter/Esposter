import type { Lamp } from "#src/models/lamps/Lamp";
import type { LampCells } from "#src/models/lamps/LampCells";

import { listLampCells } from "#src/lamps/listLampCells";

// Which lamps light each cube of the space they reach (`listLampCells`), listed whole at once
export const computeLampCells = (lamps: readonly Lamp[]): LampCells => {
  const listing = listLampCells(lamps);
  let step = listing.next();
  while (!step.done) step = listing.next();
  return step.value;
};

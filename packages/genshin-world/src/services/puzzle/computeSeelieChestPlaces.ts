import type { ChestPlace } from "#src/models/chest/ChestPlace";
import type { Seelie } from "#src/models/puzzle/Seelie";

import { SeelieState } from "#src/models/puzzle/SeelieState";
import { SEELIE_CHEST_ID_PREFIX, SEELIE_CHEST_KIND } from "#src/services/puzzle/constants";
import { createChestPlaces } from "#src/services/puzzle/createChestPlaces";

// The chest each Seelie settled in its court spawns, on the court's ground. A Seelie not yet settled spawns none
export const computeSeelieChestPlaces = (seelies: readonly Seelie[]): ChestPlace[] =>
  createChestPlaces(
    SEELIE_CHEST_KIND,
    SEELIE_CHEST_ID_PREFIX,
    seelies.filter(({ state }) => state === SeelieState.Settled).map(({ court, id }) => ({ id, position: court })),
  );

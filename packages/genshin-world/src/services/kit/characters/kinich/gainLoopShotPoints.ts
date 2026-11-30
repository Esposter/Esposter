import type { KitContext } from "#src/models/kit/KitContext";

import { LOOP_SHOT_POINTS, NIGHTSOUL_MAXIMUM } from "#src/services/kit/characters/kinich/constants";
import { generateKitNightsoulPoints } from "#src/services/kit/effects/generateKitNightsoulPoints";

export const gainLoopShotPoints = (context: KitContext): void => {
  generateKitNightsoulPoints(context, LOOP_SHOT_POINTS, NIGHTSOUL_MAXIMUM);
};

import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { GroundPoint } from "genshin-engine";

import { FIXED_STEP_SECONDS } from "#src/services/constants";
import { castKitField } from "#src/services/kit/effects/castKitField";

// A Star Jade: a field with no edge, standing until a charged attack fires it. Leaving the field loses it through the
// Swap's kit event, as gcsim clears the jades on a swap
export const castStarJade = (kitEffectState: KitEffectState, characterId: number, centre: GroundPoint): void => {
  castKitField(kitEffectState, characterId, centre, {
    nextTickSeconds: 0,
    onTick: () => undefined,
    secondsRemaining: Number.POSITIVE_INFINITY,
    tickIntervalSeconds: FIXED_STEP_SECONDS,
  });
};

import type { KitEffectState } from "#src/models/kit/KitEffectState";

import {
  CONSTELLATION_4_OVERFLOW_ID,
  CONSTELLATION_4_OVERFLOW_RATIO,
  CONSTELLATION_4_STACK_POINTS,
  CONSTELLATION_4_STACKS_ID,
} from "#src/services/kit/characters/iansan/constants";
import { CONSTELLATION_4 } from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { countKitStatusStacks } from "#src/services/kit/effects/countKitStatusStacks";

// The points Constellation 4 adds to a restore tick, as gcsim's c4Points gives them: half the overflow the last tick
// Had, and 4 for each Surging Force stack, one of which a tick spends
export const restoreConstellationFourPoints = (
  kitEffectState: KitEffectState,
  characterId: number,
  constellationCount: number,
): number => {
  if (constellationCount < CONSTELLATION_4) return 0;
  const stacks = countKitStatusStacks(kitEffectState.effects, characterId, CONSTELLATION_4_STACKS_ID);
  if (stacks > 0)
    addKitStatus(kitEffectState, characterId, {
      id: CONSTELLATION_4_STACKS_ID,
      secondsRemaining: Number.POSITIVE_INFINITY,
      stacks: stacks - 1,
    });
  const overflow = countKitStatusStacks(kitEffectState.effects, characterId, CONSTELLATION_4_OVERFLOW_ID);
  return overflow * CONSTELLATION_4_OVERFLOW_RATIO + (stacks > 0 ? CONSTELLATION_4_STACK_POINTS : 0);
};

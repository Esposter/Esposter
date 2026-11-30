import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { SEAL_SECONDS, SEAL_STATUS_IDS } from "#src/services/kit/characters/yanfei/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";

// Sets the seals Yanfei holds to the count given, each restarting its slot, so every seal runs out together
export const setSeals = (kitEffectState: KitEffectState, characterId: number, count: number): void => {
  for (const id of SEAL_STATUS_IDS.slice(0, count))
    addKitStatus(kitEffectState, characterId, { id, secondsRemaining: SEAL_SECONDS });
};

import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import {
  FATAL_RECKONING_MAX_STACKS,
  FATAL_RECKONING_SECONDS,
  FATAL_RECKONING_STATUS_ID,
} from "#src/services/kit/characters/albedo/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

// Each Transient Blossom adds a stack of Fatal Reckoning, up to four, and refreshes the thirty seconds it lasts
export const addFatalReckoningStack = (kitEffectState: KitEffectState, combatant: Combatant): void => {
  const { characterId } = combatant;
  const stacks = checkIsKitStatusActive(kitEffectState.effects, characterId, FATAL_RECKONING_STATUS_ID)
    ? (findKitStatus(kitEffectState.effects, characterId, FATAL_RECKONING_STATUS_ID)?.stacks ?? 0)
    : 0;
  addKitStatus(kitEffectState, characterId, {
    id: FATAL_RECKONING_STATUS_ID,
    secondsRemaining: FATAL_RECKONING_SECONDS,
    stacks: Math.min(FATAL_RECKONING_MAX_STACKS, stacks + 1),
  });
};

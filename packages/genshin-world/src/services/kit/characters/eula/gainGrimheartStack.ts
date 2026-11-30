import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { GRIMHEART_MAX_STACKS, GRIMHEART_STACK_IDS } from "#src/services/kit/characters/eula/constants";
import { countGrimheartStacks } from "#src/services/kit/characters/eula/countGrimheartStacks";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";

// Each Grimheart stack gained refreshes every stack's seconds, as gcsim refreshes its one duration, and two is the most
export const gainGrimheartStack = (kitEffectState: KitEffectState, combatant: Combatant, seconds: number): void => {
  const count = Math.min(countGrimheartStacks(kitEffectState.effects, combatant.characterId) + 1, GRIMHEART_MAX_STACKS);
  for (const id of GRIMHEART_STACK_IDS.slice(0, count))
    addKitStatus(kitEffectState, combatant.characterId, { id, secondsRemaining: seconds });
};

import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { addKitStatus } from "#src/services/kit/effects/addKitStatus";

// Sets the stacks a character's status of an id holds, on a status that never runs out, so the count
// Lasts as long as the state does
export const setKitStatusStacks = (
  kitEffectState: KitEffectState,
  characterId: number,
  id: string,
  stacks: number,
): void => {
  addKitStatus(kitEffectState, characterId, { id, secondsRemaining: Number.POSITIVE_INFINITY, stacks });
};

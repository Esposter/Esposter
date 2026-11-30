import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { countKitResource } from "#src/services/kit/effects/countKitResource";
import { setKitStatusStacks } from "#src/services/kit/effects/setKitStatusStacks";

// Adds an amount of a resource to what a character holds, up to its maximum, and returns what it holds then
export const gainKitResource = (
  kitEffectState: KitEffectState,
  characterId: number,
  id: string,
  amount: number,
  maximum: number,
): number => {
  const held = countKitResource(kitEffectState.effects, characterId, id);
  const total = Math.min(held + amount, maximum);
  if (total !== held) setKitStatusStacks(kitEffectState, characterId, id, total);
  return total;
};

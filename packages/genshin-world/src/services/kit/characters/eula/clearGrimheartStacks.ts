import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { checkIsGrimheartStack } from "#src/services/kit/characters/eula/checkIsGrimheartStack";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";

export const clearGrimheartStacks = (kitEffectState: KitEffectState, characterId: number): void => {
  removeKitEffects(kitEffectState, (effect) => checkIsGrimheartStack(effect, characterId));
};

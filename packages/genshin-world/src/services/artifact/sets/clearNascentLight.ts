import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { checkIsKitHoldId } from "#src/services/kit/effects/checkIsKitHoldId";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Drops the wearer's Nascent Light and the increases it holds, as a swap off the field or a burst that dispels it does
export const clearNascentLight = (
  kitEffectState: KitEffectState,
  characterId: number,
  nascentLightId: string,
  increaseId: string,
): void => {
  removeKitEffects(
    kitEffectState,
    (effect) =>
      (effect.kind === KitEffectKind.Status && effect.characterId === characterId && effect.id === nascentLightId) ||
      checkIsKitHoldId(effect, characterId, increaseId),
  );
};

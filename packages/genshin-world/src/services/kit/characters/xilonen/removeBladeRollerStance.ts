import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Removes the Blade Roller stance the Blessing entered, which ends with the Blessing however the Blessing ends
export const removeBladeRollerStance = (kitEffectState: KitEffectState, characterId: number): void => {
  removeKitEffects(
    kitEffectState,
    (effect) => effect.kind === KitEffectKind.Stance && effect.characterId === characterId,
  );
};

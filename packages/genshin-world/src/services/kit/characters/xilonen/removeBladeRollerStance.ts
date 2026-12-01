import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { KitEffectKind } from "#src/models/kit/KitEffectKind";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";

// Removes the Blade Roller stance the Blessing entered, which ends with the Blessing however the Blessing ends
export const removeBladeRollerStance = (kitEffectState: KitEffectState, characterId: number): void => {
  removeKitEffects(
    kitEffectState,
    (effect) => effect.kind === KitEffectKind.Stance && effect.characterId === characterId,
  );
};

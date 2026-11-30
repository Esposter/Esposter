import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { removeBladeRollerStance } from "#src/services/kit/characters/xilonen/removeBladeRollerStance";
import { exitKitNightsoulBlessing } from "#src/services/kit/effects/exitKitNightsoulBlessing";

// Leaves the Blessing and the Blade Roller stance with it, as gcsim's exit does
export const exitNightsoulBlessing = (kitEffectState: KitEffectState, characterId: number): void => {
  exitKitNightsoulBlessing(kitEffectState, characterId);
  removeBladeRollerStance(kitEffectState, characterId);
};

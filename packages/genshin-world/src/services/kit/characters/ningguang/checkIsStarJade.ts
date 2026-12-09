import type { KitEffect } from "#src/models/kit/KitEffect";

import { FIXED_STEP_SECONDS } from "#src/services/constants";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Whether an effect is one of a character's Star Jades: a field of hers with no edge that ticks on every step
export const checkIsStarJade = (effect: KitEffect, characterId: number): boolean =>
  effect.kind === KitEffectKind.Field &&
  effect.characterId === characterId &&
  effect.tickIntervalSeconds === FIXED_STEP_SECONDS;

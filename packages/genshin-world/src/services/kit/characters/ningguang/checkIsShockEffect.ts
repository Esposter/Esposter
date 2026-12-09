import type { KitEffect } from "#src/models/kit/KitEffect";

import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Whether a character's Shock Effect stands, which no other reset passes while it does: her field that ticks once, as
// Her Star Jades tick on every step
export const checkIsShockEffect = (effect: KitEffect, characterId: number): boolean =>
  effect.kind === KitEffectKind.Field &&
  effect.characterId === characterId &&
  effect.tickIntervalSeconds === Number.POSITIVE_INFINITY;

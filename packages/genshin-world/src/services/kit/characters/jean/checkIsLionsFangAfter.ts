import type { KitEffect } from "#src/models/kit/KitEffect";

import { LIONS_FANG_AFTER_ID } from "#src/services/kit/characters/jean/constants";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Whether an effect is the cut that lasts after a character leaves the field, its buff or the strikes it has left
export const checkIsLionsFangAfter = (effect: KitEffect, characterId: number): boolean =>
  (effect.kind === KitEffectKind.Buff && effect.characterId === characterId && effect.source === LIONS_FANG_AFTER_ID) ||
  (effect.kind === KitEffectKind.Status && effect.characterId === characterId && effect.id === LIONS_FANG_AFTER_ID);

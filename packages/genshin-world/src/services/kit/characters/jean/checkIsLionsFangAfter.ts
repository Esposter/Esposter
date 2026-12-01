import type { KitEffect } from "#src/models/kit/KitEffect";

import { KitEffectKind } from "#src/models/kit/KitEffectKind";
import { LIONS_FANG_AFTER_ID } from "#src/services/kit/characters/jean/constants";

// Whether an effect is the cut that lasts after a character leaves the field, its buff or the strikes it has left
export const checkIsLionsFangAfter = (effect: KitEffect, characterId: number): boolean =>
  (effect.kind === KitEffectKind.Buff && effect.characterId === characterId && effect.source === LIONS_FANG_AFTER_ID) ||
  (effect.kind === KitEffectKind.Status && effect.characterId === characterId && effect.id === LIONS_FANG_AFTER_ID);

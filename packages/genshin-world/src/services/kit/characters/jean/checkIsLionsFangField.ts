import type { KitEffect } from "#src/models/kit/KitEffect";

import { LIONS_FANG_FIELD_SOURCE } from "#src/services/kit/characters/jean/constants";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Whether an effect is the cut a character holds while she stands inside the field
export const checkIsLionsFangField = (effect: KitEffect, characterId: number): boolean =>
  effect.kind === KitEffectKind.Buff && effect.source === LIONS_FANG_FIELD_SOURCE && effect.characterId === characterId;

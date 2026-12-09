import type { KitEffect } from "#src/models/kit/KitEffect";

import { SEAL_STATUS_IDS } from "#src/services/kit/characters/yanfei/constants";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

export const checkIsSealStatus = (effect: KitEffect, characterId: number): boolean =>
  effect.kind === KitEffectKind.Status && effect.characterId === characterId && SEAL_STATUS_IDS.includes(effect.id);

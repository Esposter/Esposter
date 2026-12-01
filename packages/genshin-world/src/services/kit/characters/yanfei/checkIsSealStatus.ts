import type { KitEffect } from "#src/models/kit/KitEffect";

import { KitEffectKind } from "#src/models/kit/KitEffectKind";
import { SEAL_STATUS_IDS } from "#src/services/kit/characters/yanfei/constants";

export const checkIsSealStatus = (effect: KitEffect, characterId: number): boolean =>
  effect.kind === KitEffectKind.Status && effect.characterId === characterId && SEAL_STATUS_IDS.includes(effect.id);

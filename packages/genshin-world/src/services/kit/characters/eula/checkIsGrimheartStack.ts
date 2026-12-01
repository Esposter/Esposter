import type { KitEffect } from "#src/models/kit/KitEffect";

import { KitEffectKind } from "#src/models/kit/KitEffectKind";
import { GRIMHEART_STACK_IDS } from "#src/services/kit/characters/eula/constants";

export const checkIsGrimheartStack = (effect: KitEffect, characterId: number): boolean =>
  effect.kind === KitEffectKind.Status && effect.characterId === characterId && GRIMHEART_STACK_IDS.includes(effect.id);

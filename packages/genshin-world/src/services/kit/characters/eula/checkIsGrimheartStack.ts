import type { KitEffect } from "#src/models/kit/KitEffect";

import { GRIMHEART_STACK_IDS } from "#src/services/kit/characters/eula/constants";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

export const checkIsGrimheartStack = (effect: KitEffect, characterId: number): boolean =>
  effect.kind === KitEffectKind.Status && effect.characterId === characterId && GRIMHEART_STACK_IDS.includes(effect.id);

import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { SESSHOU_SAKURA_ID } from "#src/services/kit/characters/yaeMiko/constants";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// A character's totems still standing, oldest first, as the effects are kept in the order they were added
export const findStandingTotems = (effects: KitEffect[], characterId: number): KitSummon[] =>
  effects.filter(
    (effect): effect is KitSummon =>
      effect.kind === KitEffectKind.Summon &&
      effect.id === SESSHOU_SAKURA_ID &&
      effect.combatant.characterId === characterId &&
      effect.secondsRemaining > 0,
  );

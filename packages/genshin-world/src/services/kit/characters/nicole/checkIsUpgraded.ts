import type { KitEffect } from "#src/models/kit/KitEffect";

import { ASCENSION_1_SOURCE } from "#src/services/kit/characters/nicole/constants";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Whether a character holds an ascension upgrade, which her second constellation's RES reduction and her sixth's
// Defence Ignored read
export const checkIsUpgraded = (effects: readonly KitEffect[], characterId: number): boolean =>
  effects.some(
    (effect) =>
      effect.kind === KitEffectKind.Buff && effect.characterId === characterId && effect.source === ASCENSION_1_SOURCE,
  );

import type { KitEffect } from "#src/models/kit/KitEffect";

import { KitEffectKind } from "#src/models/kit/KitEffectKind";
import { SKILL_DURATION_SECONDS } from "#src/services/kit/characters/kokomi/constants";

// Tamakushi Casket, Kokomi's Ascension 1 passive, as its text gives it: Nereid's Ascension refreshes Bake-Kurage on the
// Field to its full duration. Gcsim's kokomi/asc.go sets it to 12 seconds and a frame instead, which this does not copy
export const refreshBakeKurage = (effects: KitEffect[], characterId: number): void => {
  for (const effect of effects)
    if (
      (effect.kind === KitEffectKind.Field || effect.kind === KitEffectKind.Summon) &&
      (effect.kind === KitEffectKind.Summon ? effect.combatant.characterId : effect.characterId) === characterId
    )
      effect.secondsRemaining = SKILL_DURATION_SECONDS;
};

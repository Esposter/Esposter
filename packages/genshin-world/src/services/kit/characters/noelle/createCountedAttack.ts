import type { KitActionBehaviour } from "#src/models/kit/KitActionBehaviour";
import type { KitHitBehaviour } from "#src/models/kit/KitHitBehaviour";

import { ASCENSION_4 } from "#src/services/kit/characters/noelle/constants";
import { countAttack } from "#src/services/kit/characters/noelle/countAttack";

// An attack counts once toward Ascension 4, on the first enemy any of its hits strikes, which the attack's start
// Clears
export const createCountedAttack = (healBehaviour: KitHitBehaviour, hitCount: number): KitActionBehaviour => {
  let hasCounted = false;
  return {
    hits: Array.from({ length: hitCount }, (): KitHitBehaviour => ({
      ...healBehaviour,
      onStrike: (context, { combatant }) => {
        if (combatant.ascension < ASCENSION_4 || hasCounted) return;
        hasCounted = true;
        countAttack(context, combatant.characterId);
      },
    })),
    onStart: () => {
      hasCounted = false;
    },
  };
};

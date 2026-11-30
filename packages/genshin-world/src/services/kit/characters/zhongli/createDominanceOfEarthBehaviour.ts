import type { KitHitBehaviour } from "#src/models/kit/KitHitBehaviour";

import { DOMINANCE_OF_EARTH_ASCENSION } from "#src/services/kit/characters/zhongli/constants";

// Dominance of Earth's bonus to a hit: from Ascension 4, the given share of its striker's Max HP
export const createDominanceOfEarthBehaviour = (maxHealthShare: number): KitHitBehaviour => ({
  additiveBaseDamageBonus: (combatant) =>
    combatant.ascension < DOMINANCE_OF_EARTH_ASCENSION ? 0 : maxHealthShare * combatant.attributes.maxHealth,
});

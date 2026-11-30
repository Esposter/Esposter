import type { Combatant } from "#src/models/kit/Combatant";

import { Attribute } from "#src/models/character/Attribute";
import { EVERY_ARROW_FINDS_ITS_TARGET_CRITICAL_RATE } from "#src/services/kit/characters/amber/constants";

// Ascension 1's CRIT Rate on Fiery Rain, priced by the combatant that cast it
export const addEveryArrowCriticalRate = (combatant: Combatant): Combatant => {
  const { attributeTotalMap } = combatant.attributes;
  return {
    ...combatant,
    attributes: {
      ...combatant.attributes,
      attributeTotalMap: {
        ...attributeTotalMap,
        [Attribute.CriticalRate]:
          attributeTotalMap[Attribute.CriticalRate] + EVERY_ARROW_FINDS_ITS_TARGET_CRITICAL_RATE,
      },
    },
  };
};

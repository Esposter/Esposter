import type { Combatant } from "#src/models/kit/Combatant";

import { Attribute } from "#src/models/character/Attribute";
import {
  IMPASSE_CONQUEROR_CONSTELLATION,
  IMPASSE_CONQUEROR_ENERGY_RECHARGE,
  IMPASSE_CONQUEROR_HP_THRESHOLD,
} from "#src/services/kit/characters/bennett/constants";

// Impasse Conqueror's Energy Recharge, read off the HP share a passive is given, as the character stands
export const getPassiveBonuses = (
  combatant: Combatant,
  healthShare: number,
): { amount: number; attribute: Attribute }[] =>
  combatant.constellationCount >= IMPASSE_CONQUEROR_CONSTELLATION && healthShare < IMPASSE_CONQUEROR_HP_THRESHOLD
    ? [{ amount: IMPASSE_CONQUEROR_ENERGY_RECHARGE, attribute: Attribute.EnergyRecharge }]
    : [];

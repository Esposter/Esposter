import type { Combatant } from "#src/models/kit/Combatant";

import { Element } from "#src/models/shared/Element";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";

export const checkIsAnemoTraveler = (combatant: Combatant, constellation: number): boolean =>
  combatant.characterId === TRAVELER_CHARACTER_ID &&
  combatant.element === Element.Anemo &&
  combatant.constellationCount >= constellation;

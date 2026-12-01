import type { KitContext } from "#src/models/kit/KitContext";
import type { Element } from "#src/models/shared/Element";

import { MAX_ELEMENT_COUNT } from "#src/services/kit/characters/nahida/constants";
import { CONSTELLATION_1 } from "#src/services/kit/constants";
import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";

// The count of an element among the deployed team, with the Constellation 1 tally of the counted combatant on top,
// Clamped to two
export const countTeamElement = (
  { characterIdCombatantMap, party }: KitContext,
  element: Element,
  constellationCount: number,
): number =>
  Math.min(
    MAX_ELEMENT_COUNT,
    getDeployedCharacterIds(party).filter(
      (characterId) => characterIdCombatantMap.get(characterId)?.element === element,
    ).length + (constellationCount >= CONSTELLATION_1 ? 1 : 0),
  );

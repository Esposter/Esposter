import type { KitContext } from "#src/models/kit/KitContext";
import type { Element } from "#src/models/shared/Element";

import { MAX_ELEMENT_COUNT } from "#src/services/kit/characters/nahida/constants";
import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";

// The count of an element among the deployed team, with the Constellation 1 tally on top, clamped to two
export const countTeamElement = (
  { characterIdCombatantMap, party }: KitContext,
  element: Element,
  constellationTally: number,
): number =>
  Math.min(
    MAX_ELEMENT_COUNT,
    getDeployedCharacterIds(party).filter(
      (characterId) => characterIdCombatantMap.get(characterId)?.element === element,
    ).length + constellationTally,
  );

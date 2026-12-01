import type { Combatant } from "#src/models/kit/Combatant";
import type { Party } from "#src/models/party/Party";

import { ASCENSION_4_DEFENSE_SHARES } from "#src/services/kit/characters/yunjin/constants";
import { ASCENSION_4 } from "#src/services/kit/constants";
import { getDeployedCombatants } from "#src/services/party/getDeployedCombatants";

// Ascension 4's share of Yun Jin's DEF for the Elemental Types the deployed team holds, each member's element as the
// Team stands, read from the party and the team's built combatants by id
export const getAscension4DefenseShare = (
  banner: Combatant,
  party: Party,
  characterIdCombatantMap: ReadonlyMap<number, Combatant>,
): number => {
  if (banner.ascension < ASCENSION_4) return 0;
  const elements = getDeployedCombatants(party, characterIdCombatantMap).flatMap(({ element }) =>
    element === undefined ? [] : [element],
  );
  return ASCENSION_4_DEFENSE_SHARES[new Set(elements).size - 1] ?? 0;
};

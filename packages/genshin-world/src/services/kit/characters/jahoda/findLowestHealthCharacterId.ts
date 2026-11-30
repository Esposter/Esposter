import type { Party } from "#src/models/party/Party";

import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";
import { getPartyMember } from "#src/services/party/getPartyMember";

// The deployed member with the lowest share of its health that still stands, as gcsim's lowest-HP pick finds it
export const findLowestHealthCharacterId = (party: Party): number | undefined => {
  let lowest: { characterId: number; healthShare: number } | undefined;
  for (const characterId of getDeployedCharacterIds(party)) {
    const { healthShare } = getPartyMember(party, characterId);
    if (healthShare > 0 && (lowest === undefined || healthShare < lowest.healthShare))
      lowest = { characterId, healthShare };
  }
  return lowest?.characterId;
};

import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { Party } from "#src/models/party/Party";

import { Attribute } from "#src/models/character/Attribute";
import {
  CONSTELLATION_2_ATTACK_PERCENT,
  CONSTELLATION_2_SOURCE,
  PRECISE_MOVEMENT_ID,
  PRECISE_MOVEMENT_SECONDS,
} from "#src/services/kit/characters/iansan/constants";
import { CONSTELLATION_2 } from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";

// Precise Movement's status and, from Constellation 2, the ATK it gives each other member while it lasts, as gcsim's
// `c2Init` gates its mod on the status. The party buff runs on the same seconds, and the blessing's exit ends it with
// The status
export const addPreciseMovement = (
  kitEffectState: KitEffectState,
  party: Party,
  characterId: number,
  constellationCount: number,
): void => {
  addKitStatus(kitEffectState, characterId, { id: PRECISE_MOVEMENT_ID, secondsRemaining: PRECISE_MOVEMENT_SECONDS });
  if (constellationCount < CONSTELLATION_2) return;
  for (const memberId of getDeployedCharacterIds(party))
    if (memberId !== characterId)
      buffKitMember(kitEffectState, memberId, {
        amount: CONSTELLATION_2_ATTACK_PERCENT,
        attribute: Attribute.AttackPercent,
        secondsRemaining: PRECISE_MOVEMENT_SECONDS,
        source: CONSTELLATION_2_SOURCE,
      });
};

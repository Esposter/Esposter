import type { KitContext } from "#src/models/kit/KitContext";

import { ENHANCEMENT_HEALTH_SHARE, ICEFANG_RUSH_ID } from "#src/services/kit/characters/wriothesley/constants";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { getPartyMember } from "#src/services/party/getPartyMember";

// Whether Icefang Rush holds on him and his strikes are enhanced, which needs his HP above half
export const checkIsEnhanced = ({ kitEffectState: { effects }, party }: KitContext, characterId: number): boolean =>
  checkIsKitStatusActive(effects, characterId, ICEFANG_RUSH_ID) &&
  getPartyMember(party, characterId).healthShare > ENHANCEMENT_HEALTH_SHARE;

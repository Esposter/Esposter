import type { KitContext } from "#src/models/kit/KitContext";
import type { KitStrike } from "#src/models/kit/KitStrike";

import {
  CONSTELLATION_4_BURST_SECONDS,
  CONSTELLATION_4_BURST_STATUS_ID,
  CONSTELLATION_4_ENERGY,
} from "#src/services/kit/characters/nilou/constants";
import { CONSTELLATION_4 } from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";

// Constellation 4 gives Nilou 15 energy and a burst bonus once per attack, on the first enemy its strike lands on. It
// Is set on the Pirouette third step's copy of the illusion's hit alone: gcsim checks the stance as the step starts,
// And the step's hit lands after Lunar Prayer has taken the stance, so the copy's placement stands in for that check
export const constellation4Strike = (
  { kitEffectState, party }: KitContext,
  { combatant, isFirstEnemyStruck }: KitStrike,
): void => {
  if (!isFirstEnemyStruck || combatant.constellationCount < CONSTELLATION_4) return;
  gainPartyMemberEnergy(party, combatant, CONSTELLATION_4_ENERGY);
  addKitStatus(kitEffectState, combatant.characterId, {
    id: CONSTELLATION_4_BURST_STATUS_ID,
    secondsRemaining: CONSTELLATION_4_BURST_SECONDS,
  });
};

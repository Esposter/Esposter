import type { KitContext } from "#src/models/kit/KitContext";

import {
  CONSTELLATION_4_SECONDS,
  CONSTELLATION_4_STATUS_ID,
  CONSTELLATION_6_ARMED_STATUS_ID,
  CONSTELLATION_6_ATTACKS,
  CONSTELLATION_6_SECONDS,
} from "#src/services/kit/characters/diluc/constants";
import { CONSTELLATION_4, CONSTELLATION_6 } from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";

// Constellation 4 reads each press against the one before it. The status a press leaves runs two seconds, so a press
// That finds it running came within two seconds of the last one. A follow-up that does not is the one the bonus lands
// On, and its status carries the bonus for the same two seconds. Constellation 6 arms the next two normal attacks on
// Each press
export const createSearingOnslaughtPress =
  (isFollowUp: boolean) =>
  ({ activeCombatant: combatant, kitEffectState }: KitContext) => {
    const { characterId, constellationCount } = combatant;
    if (constellationCount >= CONSTELLATION_4) {
      const isWithinTwoSeconds = checkIsKitStatusActive(kitEffectState.effects, characterId, CONSTELLATION_4_STATUS_ID);
      addKitStatus(kitEffectState, characterId, {
        id: CONSTELLATION_4_STATUS_ID,
        secondsRemaining: CONSTELLATION_4_SECONDS,
        stacks: isFollowUp && !isWithinTwoSeconds ? 1 : 0,
      });
    }
    if (constellationCount >= CONSTELLATION_6)
      addKitStatus(kitEffectState, characterId, {
        id: CONSTELLATION_6_ARMED_STATUS_ID,
        secondsRemaining: CONSTELLATION_6_SECONDS,
        stacks: CONSTELLATION_6_ATTACKS,
      });
  };

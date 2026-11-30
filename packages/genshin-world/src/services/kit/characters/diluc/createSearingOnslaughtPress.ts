import type { KitContext } from "#src/models/kit/KitContext";

import {
  CONSTELLATION_4,
  CONSTELLATION_4_SECONDS,
  CONSTELLATION_4_STATUS_ID,
  CONSTELLATION_6,
  CONSTELLATION_6_ARMED_STATUS_ID,
  CONSTELLATION_6_ATTACKS,
  CONSTELLATION_6_SECONDS,
} from "#src/services/kit/characters/diluc/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";

// Diluc's behaviour: Dawn infuses his attacks with Pyro, lengthened and joined by a Pyro DMG Bonus from Ascension 4,
// And launches its phoenix at the slash, a summon a metre ahead of him that travels forward, strikes on each of its
// Ticks and explodes at the end of its path
// Constellation 2 is built for a hit on Diluc that costs him HP, an enemy's strike, a drown or a wildlife's charge, and
// For an enemy's strike on him that a shield takes, whoever owns the shield, as gcsim's OnPlayerHit fires on a
// Shielded hit. The damageless hits of his teammates are not built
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

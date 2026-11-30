import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { checkIsCryoHydroTeam } from "#src/services/kit/characters/escoffier/checkIsCryoHydroTeam";
import {
  ASCENSION_4,
  CONSTELLATION_1_SECONDS,
  CONSTELLATION_1_STATUS_ID,
} from "#src/services/kit/characters/escoffier/constants";
import { CONSTELLATION_1 } from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";

// Constellation 1's window, which her skill and burst open for 15 seconds on an Ascension 4 Escoffier and a team of
// Cryo and Hydro members, as gcsim v2.47.2 (MIT) escoffier/cons.go's c1 does at the end of each, and the wiki states
// The same window https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/escoffier/cons.go
export const startConstellation1 = (combatant: Combatant, kitEffectState: KitEffectState): void => {
  if (
    combatant.constellationCount < CONSTELLATION_1 ||
    combatant.ascension < ASCENSION_4 ||
    !checkIsCryoHydroTeam(combatant.deployedElements)
  )
    return;
  addKitStatus(kitEffectState, combatant.characterId, {
    id: CONSTELLATION_1_STATUS_ID,
    secondsRemaining: CONSTELLATION_1_SECONDS,
  });
};

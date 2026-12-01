import type { Combatant } from "#src/models/kit/Combatant";

import { CONSTELLATION_2_NAMISEN_STACKS_MAX, NAMISEN_STACKS_MAX } from "#src/services/kit/characters/ayato/constants";
import { CONSTELLATION_2 } from "#src/services/kit/constants";

// The most Namisen stacks a character can carry, which Constellation 2 raises
export const getNamisenStacksMax = (combatant: Combatant): number =>
  combatant.constellationCount >= CONSTELLATION_2 ? CONSTELLATION_2_NAMISEN_STACKS_MAX : NAMISEN_STACKS_MAX;

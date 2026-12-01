import type { EnemyStatus } from "#src/models/enemy/EnemyStatus";
import type { Combatant } from "#src/models/kit/Combatant";

import { CONSTELLATION_2_STATUS } from "#src/services/kit/characters/emilie/constants";
import { CONSTELLATION_2 } from "#src/services/kit/constants";

// Constellation 2's status on each hit that strikes, from two constellations
export const getConstellationStatus = ({ constellationCount }: Combatant): EnemyStatus | undefined =>
  constellationCount >= CONSTELLATION_2 ? CONSTELLATION_2_STATUS : undefined;

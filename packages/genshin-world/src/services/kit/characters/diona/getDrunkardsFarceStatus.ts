import type { EnemyStatus } from "#src/models/enemy/EnemyStatus";
import type { Combatant } from "#src/models/kit/Combatant";

import { DRUNKARDS_FARCE_ASCENSION, DRUNKARDS_FARCE_STATUS } from "#src/services/kit/characters/diona/constants";

export const getDrunkardsFarceStatus = ({ ascension }: Combatant): EnemyStatus | undefined =>
  ascension >= DRUNKARDS_FARCE_ASCENSION ? DRUNKARDS_FARCE_STATUS : undefined;

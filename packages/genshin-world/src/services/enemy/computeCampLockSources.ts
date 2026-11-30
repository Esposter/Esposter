import type { ChestLockSource } from "#src/models/chest/ChestLockSource";
import type { EnemyCamp } from "#src/models/enemy/EnemyCamp";
import type { EnemyState } from "#src/models/enemy/EnemyState";

import { checkIsEnemyCampDone } from "#src/services/enemy/checkIsEnemyCampDone";

// Each camp as a lock on the chests within its reach, its points its members' spawns
export const computeCampLockSources = (
  enemyCamps: readonly EnemyCamp[],
  enemyStateMap: ReadonlyMap<string, { state: EnemyState }>,
): ChestLockSource[] =>
  enemyCamps.map((camp) => ({
    isDone: checkIsEnemyCampDone(camp, enemyStateMap),
    positions: camp.members.map(({ position }) => position),
  }));

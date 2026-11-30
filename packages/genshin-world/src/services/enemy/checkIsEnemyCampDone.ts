import type { EnemyCamp } from "#src/models/enemy/EnemyCamp";

import { EnemyState } from "#src/models/enemy/EnemyState";
import { getSpawnKey } from "#src/services/enemy/getSpawnKey";

// A camp is done once every member is dead or not spawned, which is how a defeated member stands until its respawn
// Comes
export const checkIsEnemyCampDone = (
  { id, members }: EnemyCamp,
  enemyStateMap: ReadonlyMap<string, { state: EnemyState }>,
): boolean =>
  members.every(({ id: memberId }) => {
    const enemy = enemyStateMap.get(getSpawnKey(id, memberId));
    return !enemy || enemy.state === EnemyState.Dead;
  });

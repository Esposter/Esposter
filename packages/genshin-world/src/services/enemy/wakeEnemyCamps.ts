import type { Enemy } from "#src/models/enemy/Enemy";

import { EnemyState } from "#src/models/enemy/EnemyState";
import { ENGAGED_ENEMY_STATES } from "#src/services/enemy/constants";
import { setEnemyState } from "#src/services/enemy/setEnemyState";

// Alerts every idle enemy whose camp has a member engaged, so a camp turns on its target together. The camps with a
// Member engaged are gathered into the caller's set in one pass, so each idle enemy is a lookup rather than a scan,
// And a caller stepping each frame reuses one set rather than building one a frame
export const wakeEnemyCamps = (enemyMap: ReadonlyMap<string, Enemy>, engagedCampIds: Set<string>): void => {
  engagedCampIds.clear();
  for (const { campId, state } of enemyMap.values())
    if (ENGAGED_ENEMY_STATES.includes(state)) engagedCampIds.add(campId);
  for (const enemy of enemyMap.values())
    if (enemy.state === EnemyState.Idle && engagedCampIds.has(enemy.campId)) setEnemyState(enemy, EnemyState.Alert);
};

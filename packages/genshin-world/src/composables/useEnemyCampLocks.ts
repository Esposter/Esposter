import type { ChestLockSource } from "#src/models/chest/ChestLockSource";
import type { EnemyCamp } from "#src/models/enemy/EnemyCamp";
import type { EnemyState } from "#src/models/enemy/EnemyState";

import { checkIsEnemyCampDone } from "#src/services/enemy/checkIsEnemyCampDone";
import { computeCampLockSources } from "#src/services/enemy/computeCampLockSources";

// The camps' locks as last emitted, kept as each camp's done flag in order and cleared on every load so the next step
// Emits them. A step runs each frame, so one whose flags all match builds no locks
export const useEnemyCampLocks = (onCampLocks: (campLocks: ChestLockSource[]) => void) => {
  const emittedDoneFlags: boolean[] = [];
  return {
    reset: () => {
      emittedDoneFlags.length = 0;
    },
    update: (enemyCamps: readonly EnemyCamp[], enemyStateMap: ReadonlyMap<string, { state: EnemyState }>) => {
      let isChanged = enemyCamps.length !== emittedDoneFlags.length;
      for (const [index, camp] of enemyCamps.entries()) {
        if (isChanged) break;
        isChanged = checkIsEnemyCampDone(camp, enemyStateMap) !== emittedDoneFlags[index];
      }
      if (!isChanged) return;
      const campLocks = computeCampLockSources(enemyCamps, enemyStateMap);
      emittedDoneFlags.length = 0;
      for (const { isDone } of campLocks) emittedDoneFlags.push(isDone);
      onCampLocks(campLocks);
    },
  };
};

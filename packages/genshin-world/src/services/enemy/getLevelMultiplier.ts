import type { EnemyLevelCurves } from "#src/models/enemy/EnemyLevelCurves";

import { InvalidOperationError, Operation } from "@esposter/shared";

export const getLevelMultiplier = (enemyLevelCurves: EnemyLevelCurves, curve: string, level: number): number => {
  const multiplier = enemyLevelCurves[curve]?.[level - 1];
  if (multiplier === undefined)
    throw new InvalidOperationError(Operation.Read, curve, `has no multiplier at level ${level}`);
  return multiplier;
};

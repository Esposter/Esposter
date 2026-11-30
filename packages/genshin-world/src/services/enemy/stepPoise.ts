import type { Enemy } from "#src/models/enemy/Enemy";

import { PoiseTypeSettingsMap } from "#src/services/enemy/PoiseTypeSettingsMap";
import { runDownSeconds } from "#src/services/runDownSeconds";

export const stepPoise = (enemy: Enemy, stepSeconds: number): void => {
  const { length, refillPerSecond } = PoiseTypeSettingsMap[enemy.traits.poiseType];
  if (enemy.poiseBrokenSeconds > 0) {
    enemy.poiseBrokenSeconds = Math.max(0, runDownSeconds(enemy.poiseBrokenSeconds, stepSeconds));
    if (enemy.poiseBrokenSeconds === 0) enemy.poise = length;
  } else enemy.poise = Math.min(length, enemy.poise + refillPerSecond * stepSeconds);
};

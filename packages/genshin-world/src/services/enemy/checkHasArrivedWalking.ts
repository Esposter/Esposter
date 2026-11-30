import type { Enemy } from "#src/models/enemy/Enemy";
import type { GroundPoint } from "genshin-engine";

import { ENEMY_ARRIVAL_DISTANCE } from "#src/services/enemy/constants";
import { face } from "#src/services/enemy/face";
import { computeGroundDistance } from "genshin-engine";

// Walks an enemy at most `distance` toward a point, facing it, and returns whether it has arrived
export const checkHasArrivedWalking = (enemy: Enemy, point: GroundPoint, distance: number): boolean => {
  face(enemy, point);
  const remaining = computeGroundDistance(point, enemy.position);
  if (remaining <= Math.max(distance, ENEMY_ARRIVAL_DISTANCE)) {
    enemy.position.x = point.x;
    enemy.position.z = point.z;
    return true;
  }

  enemy.position.x += ((point.x - enemy.position.x) / remaining) * distance;
  enemy.position.z += ((point.z - enemy.position.z) / remaining) * distance;
  return false;
};

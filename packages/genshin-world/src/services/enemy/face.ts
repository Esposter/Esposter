import type { Enemy } from "#src/models/enemy/Enemy";
import type { GroundPoint } from "genshin-engine";

import { computeGroundDistance } from "genshin-engine";

export const face = (enemy: Enemy, point: GroundPoint): void => {
  if (computeGroundDistance(point, enemy.position) === 0) return;
  enemy.heading = Math.atan2(point.x - enemy.position.x, point.z - enemy.position.z);
};

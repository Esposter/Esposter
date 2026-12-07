import type { Enemy } from "#src/models/enemy/Enemy";
import type { KitContext } from "#src/models/kit/KitContext";

import { checkIsEnemyStrikable } from "#src/services/enemy/checkIsEnemyStrikable";
import { computeGroundDistance } from "genshin-engine/pure";

const SHOOTING_STAR_REACH = 10;
// The enemy a Shooting Star flies at: the closest living one within its reach of the body, or none
export const findShootingStarTarget = ({ body, enemyMap }: KitContext): Enemy | undefined => {
  let target: Enemy | undefined;
  let targetDistance = Number.POSITIVE_INFINITY;
  for (const enemy of enemyMap.values()) {
    if (!checkIsEnemyStrikable(enemy)) continue;
    const distance = computeGroundDistance(enemy.position, body.position);
    if (distance <= SHOOTING_STAR_REACH && distance < targetDistance) {
      target = enemy;
      targetDistance = distance;
    }
  }
  return target;
};

import type { Enemy } from "#src/models/enemy/Enemy";
import type { KitStrike } from "#src/models/kit/KitStrike";

import { checkIsInAttackArea } from "#src/services/kit/checkIsInAttackArea";
import { checkIsInKitHitbox } from "#src/services/kit/checkIsInKitHitbox";

// Whether a strike's reach misses an enemy: its target's hitbox, its target alone, or else its hit's area about the
// Body
export const checkIsOutOfStrikeReach = ({ body, hit, hitbox, target }: KitStrike, enemy: Enemy): boolean => {
  if (target === undefined) return !checkIsInAttackArea(hit.hitArea, body, enemy);
  if (hitbox === undefined) return target !== enemy;
  return !checkIsInKitHitbox(hitbox, target.position, enemy.position);
};

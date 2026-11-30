import type { AttackTag } from "#src/models/combat/AttackTag";
import type { KitHit } from "#src/models/kit/KitHit";

export const tagHit = (hit: KitHit, attackTag: AttackTag): void => {
  hit.actionAttackTag ??= attackTag;
  hit.attackTag ??= attackTag;
};

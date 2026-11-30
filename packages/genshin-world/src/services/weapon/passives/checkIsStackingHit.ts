import { AttackTag } from "#src/models/combat/AttackTag";

const STACKING_ATTACK_TAGS = new Set<AttackTag>([
  AttackTag.ChargedAttack,
  AttackTag.ElementalBurst,
  AttackTag.ElementalSkill,
  AttackTag.NormalAttack,
]);

export const checkIsStackingHit = (attackTag: AttackTag | undefined): boolean =>
  attackTag !== undefined && STACKING_ATTACK_TAGS.has(attackTag);

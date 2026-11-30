import { AttackTag } from "#src/models/combat/AttackTag";

// The attack tags a Waves stage's hits are counted from: a Normal, Charged or Plunging attack, or an elemental skill or
// Burst
const WAVES_ATTACK_TAGS: ReadonlySet<AttackTag> = new Set([
  AttackTag.ChargedAttack,
  AttackTag.ElementalBurst,
  AttackTag.ElementalSkill,
  AttackTag.NormalAttack,
  AttackTag.PlungingAttack,
]);

export const checkIsWavesAttackTag = (attackTag: AttackTag | undefined): boolean =>
  attackTag !== undefined && WAVES_ATTACK_TAGS.has(attackTag);

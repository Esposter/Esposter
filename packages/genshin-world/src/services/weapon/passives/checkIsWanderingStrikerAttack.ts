import { AttackTag } from "#src/models/combat/AttackTag";
import { checkIsNormalOrChargedAttack } from "#src/services/kit/checkIsNormalOrChargedAttack";

export const checkIsWanderingStrikerAttack = (attackTag: AttackTag | undefined): boolean =>
  checkIsNormalOrChargedAttack(attackTag) || attackTag === AttackTag.PlungingAttack;

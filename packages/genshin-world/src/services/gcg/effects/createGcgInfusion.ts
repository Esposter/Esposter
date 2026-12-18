import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";
import type { Element } from "#src/models/shared/Element";

import { GcgDamageKind } from "#src/models/gcg/GcgDamageKind";
import { GcgSkillKind } from "#src/models/gcg/GcgSkillKind";

// An infusion: the character it is attached to has its Physical DMG dealt converted to the element.
// It lasts for the given rounds and can add damage to Normal Attacks independently of their element.
export const createGcgInfusion = (element: Element, rounds = 2, normalAttackBonus = 0): GcgCardModule => ({
  initialRounds: rounds,
  modifyDamageDealt: (context, damage) => {
    const damageType = damage.damageType === GcgDamageKind.Physical ? element : damage.damageType;
    const bonus = context.skill?.kind === GcgSkillKind.NormalAttack ? normalAttackBonus : 0;
    if (bonus !== 0) return { ...damage, damageType, value: damage.value + bonus };
    return damageType === damage.damageType ? damage : { ...damage, damageType };
  },
});

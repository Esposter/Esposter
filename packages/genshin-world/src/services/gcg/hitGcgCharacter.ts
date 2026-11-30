import type { GcgCharacterState } from "#src/models/gcg/GcgCharacterState";
import type { GcgDamage } from "#src/models/gcg/GcgDamage";
import type { GcgDealtDamage } from "#src/models/gcg/GcgDealtDamage";
import type { GcgDuel } from "#src/models/gcg/GcgDuel";
import type { GcgEffectContext } from "#src/models/gcg/GcgEffectContext";
import type { GcgRule } from "#src/models/gcg/GcgRule";
import type { applyGcgDamage } from "#src/services/gcg/applyGcgDamage";

import { GcgDamageKind } from "#src/models/gcg/GcgDamageKind";
import { applyGcgElementalDamage } from "#src/services/gcg/applyGcgElementalDamage";
import { checkIsGcgElementImmune } from "#src/services/gcg/effects/checkIsGcgElementImmune";
import { findGcgPermanentAura } from "#src/services/gcg/effects/findGcgPermanentAura";
import { hurtGcgCharacter } from "#src/services/gcg/hurtGcgCharacter";
import { recordGcgHit } from "#src/services/gcg/recordGcgHit";
import { takeGcgFrozenBonus } from "#src/services/gcg/takeGcgFrozenBonus";

export const hitGcgCharacter = (
  duel: GcgDuel,
  sourceSideIndex: number,
  hit: GcgCharacterState,
  damage: GcgDamage,
  rule: GcgRule,
  dealt: GcgDealtDamage[],
  context: GcgEffectContext,
  dealDamage: typeof applyGcgDamage,
): void => {
  if (damage.damageType === GcgDamageKind.Piercing) {
    recordGcgHit(dealt, hit, damage.damageType);
    hurtGcgCharacter(duel, sourceSideIndex, hit, damage.value, { isPiercing: true });
  } else if (damage.damageType === GcgDamageKind.Physical) {
    recordGcgHit(dealt, hit, damage.damageType);
    hurtGcgCharacter(duel, sourceSideIndex, hit, damage.value + takeGcgFrozenBonus(hit, damage.damageType), {
      isPiercing: false,
    });
  } else if (!checkIsGcgElementImmune([...hit.equipments, ...hit.statuses], damage.damageType, duel.cardModules)) {
    applyGcgElementalDamage(
      duel,
      sourceSideIndex,
      hit,
      damage.damageType,
      damage.value,
      rule,
      dealt,
      context,
      dealDamage,
    );
    const permanentAura = findGcgPermanentAura([...hit.equipments, ...hit.statuses], duel.cardModules);
    if (permanentAura !== undefined) hit.aura = permanentAura;
  }
};

import type { GcgCharacterState } from "#src/models/gcg/GcgCharacterState";
import type { GcgDealtDamage } from "#src/models/gcg/GcgDealtDamage";
import type { GcgDuel } from "#src/models/gcg/GcgDuel";
import type { GcgEffectContext } from "#src/models/gcg/GcgEffectContext";
import type { GcgRule } from "#src/models/gcg/GcgRule";
import type { Element } from "#src/models/shared/Element";
import type { applyGcgDamage } from "#src/services/gcg/applyGcgDamage";

import { GcgAura } from "#src/models/gcg/GcgAura";
import { applyGcgReactionEffects } from "#src/services/gcg/applyGcgReactionEffects";
import { GCG_AURA_ELEMENTS } from "#src/services/gcg/constants";
import { GcgReactionKindBonusMap } from "#src/services/gcg/GcgReactionKindBonusMap";
import { getGcgReactionKind } from "#src/services/gcg/getGcgReactionKind";
import { hurtGcgCharacter } from "#src/services/gcg/hurtGcgCharacter";
import { recordGcgHit } from "#src/services/gcg/recordGcgHit";
import { takeGcgFrozenBonus } from "#src/services/gcg/takeGcgFrozenBonus";

// An elemental hit: its Frozen bonus, then the reaction its aura makes with the element if the rule lists one, which
// Consumes the aura, adds its damage and leaves its effects. Otherwise the element applies its aura, when it is one
// That applies
export const applyGcgElementalDamage = (
  duel: GcgDuel,
  sourceSideIndex: number,
  hit: GcgCharacterState,
  element: Element,
  value: number,
  rule: GcgRule,
  dealt: GcgDealtDamage[],
  context: GcgEffectContext,
  dealDamage: typeof applyGcgDamage,
): void => {
  const aura = hit.aura;
  const reaction = aura === GcgAura.None ? undefined : getGcgReactionKind(rule, aura, element);
  let damageValue = value + takeGcgFrozenBonus(hit, element);
  if (aura === GcgAura.None || reaction === undefined) {
    recordGcgHit(dealt, hit, element);
    if (GCG_AURA_ELEMENTS.includes(element)) hit.aura = element;
    hurtGcgCharacter(duel, sourceSideIndex, hit, damageValue, { isPiercing: false });
    return;
  }
  recordGcgHit(dealt, hit, element, reaction);
  damageValue += GcgReactionKindBonusMap[reaction];
  hit.aura = GcgAura.None;
  hurtGcgCharacter(duel, sourceSideIndex, hit, damageValue, { isPiercing: false });
  applyGcgReactionEffects(duel, sourceSideIndex, hit, reaction, aura, dealt, context, dealDamage);
};

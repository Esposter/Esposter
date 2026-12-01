import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { GcgDamageKind } from "#src/models/gcg/GcgDamageKind";
import { Element } from "#src/models/shared/Element";
import { CRYO_ELEMENTAL_INFUSION_ID, KANTEN_SENMYOU_BLESSING_ID } from "#src/services/gcg/cards/constants";
import { checkIsGcgRoundUseLeft } from "#src/services/gcg/effects/checkIsGcgRoundUseLeft";
import { checkIsGcgSwitchCost } from "#src/services/gcg/effects/checkIsGcgSwitchCost";
import { recordGcgRoundUse } from "#src/services/gcg/effects/recordGcgRoundUse";
import { takeOne } from "@esposter/shared";

const KANTEN_SENMYOU_BLESSING_DAMAGE_BONUS = 1;
// Kanten Senmyou Blessing, Kamisato Ayaka's equipment: while she holds Cryo Elemental Infusion, she deals +1 Cryo DMG.
// When she is switched to, the switch costs one die less, once per Round (the wiki's Kanten Senmyou Blessing
// (Equipment Card)).
// Only the active character's equipment is listed for DMG, so the active character is the one it is attached to.
export const kantenSenmyouBlessing: GcgCardModule = {
  modifyDamageDealt: ({ duel, sideIndex }, damage) => {
    const side = takeOne(duel.sides, sideIndex);
    if (
      !takeOne(side.characters, side.activeIndex).statuses.some(({ cardId }) => cardId === CRYO_ELEMENTAL_INFUSION_ID)
    )
      return damage;
    if (damage.damageType !== GcgDamageKind.Physical && damage.damageType !== Element.Cryo) return damage;
    return { ...damage, value: damage.value + KANTEN_SENMYOU_BLESSING_DAMAGE_BONUS };
  },
  onCostPaid: ({ duel, sideIndex }, subject) => {
    if (checkIsGcgSwitchCost(subject)) recordGcgRoundUse(takeOne(duel.sides, sideIndex), KANTEN_SENMYOU_BLESSING_ID);
  },
  reduceCost: ({ characterIndex, duel, sideIndex }, subject) =>
    checkIsGcgSwitchCost(subject) &&
    subject.switchTo === characterIndex &&
    checkIsGcgRoundUseLeft(takeOne(duel.sides, sideIndex), KANTEN_SENMYOU_BLESSING_ID)
      ? { count: 1, element: undefined }
      : undefined,
};

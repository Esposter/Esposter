import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { GcgDamageKind } from "#src/models/gcg/GcgDamageKind";
import { Element } from "#src/models/shared/Element";
import { STONE_FORCE_ID, STONEHIDE_ID } from "#src/services/gcg/cards/constants";
import { recordGcgRoundUse } from "#src/services/gcg/effects/recordGcgRoundUse";
import { takeOne } from "@esposter/shared";

const STONE_FORCE_BONUS = 1;

// Stone Force, a status on the character it is attached to: its Physical DMG is converted to Geo DMG, and its first DMG
// Of each round is one more. It is removed alongside the Stonehide its character holds, so it is taken off once none is
// Left
export const stoneForce: GcgCardModule = {
  checkIsSpent: (side, zoneCard) => {
    const owner = side.characters.find(({ statuses }) => statuses.includes(zoneCard));
    return !owner?.statuses.some(({ cardId }) => cardId === STONEHIDE_ID);
  },
  modifyDamageDealt: (context, damage) => {
    const converted = damage.damageType === GcgDamageKind.Physical ? { ...damage, damageType: Element.Geo } : damage;
    const side = takeOne(context.duel.sides, context.sideIndex);
    if (!recordGcgRoundUse(side, STONE_FORCE_ID)) return converted;
    return { ...converted, value: converted.value + STONE_FORCE_BONUS };
  },
};

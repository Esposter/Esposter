import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { GcgSkillKind } from "#src/models/gcg/GcgSkillKind";
import { RANA_ID } from "#src/services/gcg/cards/constants";
import { createGcgDice } from "#src/services/gcg/effects/createGcgDice";
import { recordGcgRoundUse } from "#src/services/gcg/effects/recordGcgRoundUse";
import { findGcgAdjacentCharacterIndex } from "#src/services/gcg/findGcgAdjacentCharacterIndex";
import { takeOne } from "@esposter/shared";

// Rana, a companion: after her side's character uses an Elemental Skill, a die of the element of the next off-field
// Character is created, once per Round (the wiki's Rana (Support Card)). The skill counts only when her side is the
// Acting side
export const rana: GcgCardModule = {
  onAnySkillUsed: ({ duel, sideIndex }, skill) => {
    if (duel.actingSideIndex !== sideIndex || skill.kind !== GcgSkillKind.ElementalSkill) return;
    const side = takeOne(duel.sides, sideIndex);
    const nextIndex = findGcgAdjacentCharacterIndex(side, side.activeIndex, 1);
    if (nextIndex === undefined) return;
    if (!recordGcgRoundUse(side, RANA_ID)) return;
    createGcgDice(side, takeOne(side.characters, nextIndex).character.element, 1);
  },
};

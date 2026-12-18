import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { GcgSkillKind } from "#src/models/gcg/GcgSkillKind";
import { Element } from "#src/models/shared/Element";
import { attachSuperlativeSuperstrength } from "#src/services/gcg/cards/attachSuperlativeSuperstrength";
import { createGcgInfusion } from "#src/services/gcg/effects/createGcgInfusion";
import { recordGcgRoundUse } from "#src/services/gcg/effects/recordGcgRoundUse";
import { takeOne } from "@esposter/shared";

const RAGING_ONI_KING_BONUS = 1;
const RAGING_ONI_KING_ROUNDS = 2;
// Raging Oni King, a status on the character it is attached to for two rounds: her Normal Attacks deal 1 more DMG, her
// Physical DMG is converted to Geo DMG, and once a round, after a Normal Attack, she gains Superlative Superstrength
export const ragingOniKing: GcgCardModule = {
  ...createGcgInfusion(Element.Geo, RAGING_ONI_KING_ROUNDS, RAGING_ONI_KING_BONUS),
  onSkillUsed: ({ characterIndex, duel, sideIndex }, skill, zoneCard) => {
    const side = takeOne(duel.sides, sideIndex);
    if (skill.kind !== GcgSkillKind.NormalAttack || characterIndex === undefined) return;
    if (!recordGcgRoundUse(side, zoneCard.cardId)) return;
    attachSuperlativeSuperstrength(takeOne(side.characters, characterIndex));
  },
};

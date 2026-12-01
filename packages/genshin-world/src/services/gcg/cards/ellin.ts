import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { ELLIN_ID } from "#src/services/gcg/cards/constants";
import { checkIsGcgRoundUseLeft } from "#src/services/gcg/effects/checkIsGcgRoundUseLeft";
import { recordGcgRoundUse } from "#src/services/gcg/effects/recordGcgRoundUse";
import { takeOne } from "@esposter/shared";

// Ellin: once per round, a skill used after it was already used this round spends one die less
export const ellin: GcgCardModule = {
  onCostPaid: ({ duel, sideIndex }) => {
    recordGcgRoundUse(takeOne(duel.sides, sideIndex), ELLIN_ID);
  },
  reduceCost: ({ duel, sideIndex }, subject) => {
    const side = takeOne(duel.sides, sideIndex);
    const isRepeated = subject.skill !== undefined && side.usedSkillIds.includes(subject.skill.id);
    return isRepeated && checkIsGcgRoundUseLeft(side, ELLIN_ID) ? { count: 1, element: undefined } : undefined;
  },
};

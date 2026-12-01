import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { KATHERYNE_ID } from "#src/services/gcg/cards/constants";
import { recordGcgRoundUse } from "#src/services/gcg/effects/recordGcgRoundUse";
import { takeOne } from "@esposter/shared";

// Katheryne: once a round, a switch of character is a fast action instead of a combat action
export const katheryne: GcgCardModule = {
  checkIsSwitchFast: ({ duel, sideIndex }) => {
    const side = takeOne(duel.sides, sideIndex);
    return recordGcgRoundUse(side, KATHERYNE_ID);
  },
};

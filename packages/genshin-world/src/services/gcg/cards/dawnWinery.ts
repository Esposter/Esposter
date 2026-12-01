import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { DAWN_WINERY_ID } from "#src/services/gcg/cards/constants";
import { checkIsGcgRoundUseLeft } from "#src/services/gcg/effects/checkIsGcgRoundUseLeft";
import { checkIsGcgSwitchCost } from "#src/services/gcg/effects/checkIsGcgSwitchCost";
import { recordGcgRoundUse } from "#src/services/gcg/effects/recordGcgRoundUse";
import { takeOne } from "@esposter/shared";

const DAWN_WINERY_SWITCH_LIMIT = 2;
// Dawn Winery: when its side switches characters, one die of any face less is spent, twice a round
export const dawnWinery: GcgCardModule = {
  onCostPaid: ({ duel, sideIndex }, subject) => {
    if (checkIsGcgSwitchCost(subject))
      recordGcgRoundUse(takeOne(duel.sides, sideIndex), DAWN_WINERY_ID, DAWN_WINERY_SWITCH_LIMIT);
  },
  reduceCost: ({ duel, sideIndex }, subject) => {
    const side = takeOne(duel.sides, sideIndex);
    return checkIsGcgSwitchCost(subject) && checkIsGcgRoundUseLeft(side, DAWN_WINERY_ID, DAWN_WINERY_SWITCH_LIMIT)
      ? { count: 1, element: undefined }
      : undefined;
  },
};

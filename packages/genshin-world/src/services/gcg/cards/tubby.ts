import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { TUBBY_ID } from "#src/services/gcg/cards/constants";
import { checkIsGcgRoundUseLeft } from "#src/services/gcg/effects/checkIsGcgRoundUseLeft";
import { recordGcgRoundUse } from "#src/services/gcg/effects/recordGcgRoundUse";
import { takeOne } from "@esposter/shared";

const TUBBY_REDUCTION = 2;
// Tubby: when a Location Support Card is played, two dice of any face less are spent, once a round
export const tubby: GcgCardModule = {
  onCostPaid: ({ duel, sideIndex }, subject) => {
    if (subject.card?.isLocation) recordGcgRoundUse(takeOne(duel.sides, sideIndex), TUBBY_ID);
  },
  reduceCost: ({ duel, sideIndex }, subject) =>
    subject.card?.isLocation && checkIsGcgRoundUseLeft(takeOne(duel.sides, sideIndex), TUBBY_ID)
      ? { count: TUBBY_REDUCTION, element: undefined }
      : undefined,
};

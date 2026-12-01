import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";
import type { GcgCostReduction } from "#src/models/gcg/GcgCostReduction";
import type { GcgCostSubject } from "#src/models/gcg/GcgCostSubject";
import type { GcgEffectContext } from "#src/models/gcg/GcgEffectContext";

import { checkIsGcgRoundUseLeft } from "#src/services/gcg/effects/checkIsGcgRoundUseLeft";
import { recordGcgRoundUse } from "#src/services/gcg/effects/recordGcgRoundUse";
import { takeOne } from "@esposter/shared";

// A once-per-round reduction of a cost, which the given check sets for a subject.
// Its card is marked as used in the round once the cost is paid, and no reduction is due from it again in that round.
export const createGcgOncePerRoundCostReduction = (
  cardId: number,
  getReduction: (context: GcgEffectContext, subject: GcgCostSubject) => GcgCostReduction | undefined,
): Pick<GcgCardModule, "onCostPaid" | "reduceCost"> => ({
  onCostPaid: (context) => {
    recordGcgRoundUse(takeOne(context.duel.sides, context.sideIndex), cardId);
  },
  reduceCost: (context, subject) =>
    checkIsGcgRoundUseLeft(takeOne(context.duel.sides, context.sideIndex), cardId)
      ? getReduction(context, subject)
      : undefined,
});

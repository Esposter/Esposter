import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";
import type { GcgSkillKind } from "#src/models/gcg/GcgSkillKind";
import type { Element } from "#src/models/shared/Element";

import { checkIsGcgReductionDue } from "#src/services/gcg/effects/checkIsGcgReductionDue";
import { createGcgOncePerRoundCostReduction } from "#src/services/gcg/effects/createGcgOncePerRoundCostReduction";

// A once-per-round reduction of one die of an element, spent by the first talent card played or skill used in a round
// That costs such a die, or, given a skill kind, by the first skill of that kind alone
export const createGcgElementCostReduction = (
  cardId: number,
  element: Element,
  skillKind?: GcgSkillKind,
): Pick<GcgCardModule, "onCostPaid" | "reduceCost"> =>
  createGcgOncePerRoundCostReduction(cardId, (_context, subject) =>
    checkIsGcgReductionDue(subject, element, skillKind) ? { count: 1, element } : undefined,
  );

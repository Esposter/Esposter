import type { GcgCost } from "#src/models/gcg/GcgCost";
import type { GcgCostReduction } from "#src/models/gcg/GcgCostReduction";
import type { Element } from "#src/models/shared/Element";

import { GcgCostKind } from "#src/models/gcg/GcgCostKind";

export const checkIsGcgCostMatched = (
  cost: GcgCost,
  reduction: GcgCostReduction,
  matchingElement: Element,
): boolean => {
  if (reduction.kind !== undefined && cost.kind !== reduction.kind) return false;
  if (reduction.element === undefined) return true;
  if (cost.kind === GcgCostKind.Dice) return cost.element === reduction.element;
  else return cost.kind === GcgCostKind.Matching && matchingElement === reduction.element;
};

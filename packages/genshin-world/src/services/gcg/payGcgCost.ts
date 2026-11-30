import type { GcgCost } from "#src/models/gcg/GcgCost";
import type { GcgSideState } from "#src/models/gcg/GcgSideState";
import type { Element } from "#src/models/shared/Element";

import { GcgCostKind } from "#src/models/gcg/GcgCostKind";
import { checkIsGcgIndexSelection } from "#src/services/gcg/checkIsGcgIndexSelection";
import { takeFace } from "#src/services/gcg/takeFace";

// Pays a skill's or a card's dice costs from the dice chosen, which must be exactly the number the costs take.
// Dice of an element are used first, then matching dice of the character's element, then unaligned dice of any face.
// Matching and unaligned dice each take an Omni Die once their own face runs out.
// Refused, and the dice left as they were, when the chosen dice do not cover the costs.
export const payGcgCost = (
  side: GcgSideState,
  matchingElement: Element,
  costs: GcgCost[],
  paidDiceIndices: number[],
): boolean => {
  const requiredCount = costs.reduce(
    (total, cost) => (cost.kind === GcgCostKind.Energy ? total : total + cost.count),
    0,
  );
  if (paidDiceIndices.length !== requiredCount || !checkIsGcgIndexSelection(paidDiceIndices, side.dice.length))
    return false;
  let remainingFaces = side.dice.filter((_face, index) => paidDiceIndices.includes(index));
  for (const cost of costs) {
    if (cost.kind !== GcgCostKind.Dice) continue;
    for (let paid = 0; paid < cost.count; paid++) {
      const facesLeft = takeFace(remainingFaces, cost.element);
      if (!facesLeft) return false;
      remainingFaces = facesLeft;
    }
  }
  for (const cost of costs) {
    if (cost.kind !== GcgCostKind.Matching) continue;
    for (let paid = 0; paid < cost.count; paid++) {
      const facesLeft = takeFace(remainingFaces, matchingElement);
      if (!facesLeft) return false;
      remainingFaces = facesLeft;
    }
  }
  for (const cost of costs) {
    if (cost.kind !== GcgCostKind.Unaligned) continue;
    for (let paid = 0; paid < cost.count; paid++) remainingFaces.shift();
  }
  side.dice = side.dice.filter((_face, index) => !paidDiceIndices.includes(index));
  return true;
};

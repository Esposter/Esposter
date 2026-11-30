import type { GcgReactionKind } from "#src/models/gcg/GcgReactionKind";
import type { GcgRule } from "#src/models/gcg/GcgRule";
import type { Element } from "#src/models/shared/Element";

import { GCG_REACTION_PAIRS } from "#src/services/gcg/constants";

// The reaction two elements make under a rule, when the rule lists the pair in either order, or nothing when it does
// Not
export const getGcgReactionKind = (
  rule: GcgRule,
  firstElement: Element,
  secondElement: Element,
): GcgReactionKind | undefined => {
  if (!rule.reactions.some(({ elements }) => checkIsSamePair(elements, firstElement, secondElement))) return undefined;
  return GCG_REACTION_PAIRS.find(([pairFirst, pairSecond]) =>
    checkIsSamePair([pairFirst, pairSecond], firstElement, secondElement),
  )?.[2];
};

const checkIsSamePair = (pair: [Element, Element], firstElement: Element, secondElement: Element): boolean =>
  (pair[0] === firstElement && pair[1] === secondElement) || (pair[0] === secondElement && pair[1] === firstElement);

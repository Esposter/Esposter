import type { GcgReactionKind } from "#src/models/gcg/GcgReactionKind";
import type { GcgRule } from "#src/models/gcg/GcgRule";
import type { Element } from "#src/models/shared/Element";

import { GcgReactionIdKindMap } from "#src/services/gcg/GcgReactionIdKindMap";

// The reaction two elements make under a rule, when the rule lists the pair in either order, or nothing when it does
// Not
export const getGcgReactionKind = (
  rule: GcgRule,
  firstElement: Element,
  secondElement: Element,
): GcgReactionKind | undefined => {
  const reaction = rule.reactions.find(
    ({ elements: [pairFirst, pairSecond] }) =>
      (pairFirst === firstElement && pairSecond === secondElement) ||
      (pairFirst === secondElement && pairSecond === firstElement),
  );
  return reaction && GcgReactionIdKindMap[reaction.id];
};

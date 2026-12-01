import type { DirectiveRecord } from "#src/models/sweeps/directives/DirectiveRecord";
import type { ReasonCount } from "#src/models/sweeps/directives/ReasonCount";

import { MIN_REPEATED_REASON_COUNT } from "#src/services/sweeps/directives/constants";
import { toReasonCounts } from "#src/services/sweeps/directives/toReasonCounts";
import { compareText, getOrCreate, takeOne } from "@esposter/shared";

// The reasons that recur across the directives, most repeated first, each with the rule it is written under
export const rankReasons = (directives: DirectiveRecord[]): ReasonCount[] => {
  const groups = new Map<string, ReasonCount[]>();
  for (const reasonCount of directives.flatMap((directive) => toReasonCounts(directive)))
    getOrCreate(groups, JSON.stringify([reasonCount.rule, reasonCount.reason]), () => []).push(reasonCount);

  return Array.from(groups.values(), (group) => ({ ...takeOne(group, 0), count: group.length }))
    .filter(({ count }) => count >= MIN_REPEATED_REASON_COUNT)
    .toSorted(
      (firstReasonCount, secondReasonCount) =>
        secondReasonCount.count - firstReasonCount.count ||
        compareText(firstReasonCount.reason, secondReasonCount.reason) ||
        compareText(firstReasonCount.rule, secondReasonCount.rule),
    );
};

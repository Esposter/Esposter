import type { DirectiveRecord } from "#src/models/sweeps/directives/DirectiveRecord";
import type { ReasonCount } from "#src/models/sweeps/directives/ReasonCount";

// The reason a directive carries, once for each rule it names; a bare directive names none, so its rule is ""
export const toReasonCounts = ({ reason, rules }: DirectiveRecord): ReasonCount[] => {
  if (!reason) return [];
  if (rules.length === 0) return [{ count: 1, reason, rule: "" }];
  return rules.map((rule) => ({ count: 1, reason, rule }));
};

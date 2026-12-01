import type { ReasonCount } from "#src/models/sweeps/directives/ReasonCount";

import { NO_RULE_LABEL } from "#src/services/sweeps/directives/constants";

// Each reason that recurs, most repeated first, beside the rule its directives name
export const formatReasonSection = (reasons: ReasonCount[]): string[] =>
  reasons.length === 0
    ? ["  none repeated"]
    : reasons.map(({ count, reason, rule }) => `  ${count}  ${rule || NO_RULE_LABEL}  ${reason}`);

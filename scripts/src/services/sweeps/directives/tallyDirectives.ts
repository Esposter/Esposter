import type { DirectiveRecord } from "#src/models/sweeps/directives/DirectiveRecord";
import type { DirectiveTally } from "#src/models/sweeps/directives/DirectiveTally";
import type { RuleDirectiveCount } from "#src/models/sweeps/directives/RuleDirectiveCount";

import { addDirectiveToCount } from "#src/services/sweeps/directives/addDirectiveToCount";
import { EMPTY_DIRECTIVE_SCOPE_COUNT } from "#src/services/sweeps/directives/constants";
import { compareText } from "@esposter/shared";

// The directives grouped by the rule each one names, most directives first, with the bare ones kept apart
export const tallyDirectives = (directives: DirectiveRecord[]): DirectiveTally => {
  const bareDirectives = directives
    .filter(({ rules }) => rules.length === 0)
    .reduce((count, directive) => addDirectiveToCount(count, directive), EMPTY_DIRECTIVE_SCOPE_COUNT);
  const ruleNames = [...new Set(directives.flatMap(({ rules }) => rules))];
  const directivesByRule: RuleDirectiveCount[] = ruleNames
    .map((rule) => ({
      ...directives
        .filter(({ rules }) => rules.includes(rule))
        .reduce((count, directive) => addDirectiveToCount(count, directive), EMPTY_DIRECTIVE_SCOPE_COUNT),
      rule,
    }))
    .toSorted(
      (firstRuleCount, secondRuleCount) =>
        secondRuleCount.total - firstRuleCount.total || compareText(firstRuleCount.rule, secondRuleCount.rule),
    );
  return { bareDirectives, directivesByRule };
};

import type { DirectiveScopeCount } from "#src/models/sweeps/directives/DirectiveScopeCount";
import type { RuleDirectiveCount } from "#src/models/sweeps/directives/RuleDirectiveCount";

// The directives grouped by the rule they name, with the bare ones that name none kept apart
export interface DirectiveTally {
  bareDirectives: DirectiveScopeCount;
  directivesByRule: RuleDirectiveCount[];
}

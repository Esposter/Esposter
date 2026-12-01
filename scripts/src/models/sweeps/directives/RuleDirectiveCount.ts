import type { DirectiveScopeCount } from "#src/models/sweeps/directives/DirectiveScopeCount";

// The directives naming one rule, split by scope
export interface RuleDirectiveCount extends DirectiveScopeCount {
  rule: string;
}

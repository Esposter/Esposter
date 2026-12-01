import type { DirectiveScopeCount } from "#src/models/sweeps/directives/DirectiveScopeCount";
import type { ProbedRule } from "#src/models/sweeps/directives/ProbedRule";
import type { ReasonCount } from "#src/models/sweeps/directives/ReasonCount";
import type { RuleDirectiveCount } from "#src/models/sweeps/directives/RuleDirectiveCount";
import type { RuleFindings } from "#src/models/sweeps/directives/RuleFindings";
import type { SelectorEntryFindings } from "#src/models/sweeps/directives/SelectorEntryFindings";

// Everything one run of the census reads: the commit it linted and the four sections the session prints
export interface CensusReport {
  bareDirectives: DirectiveScopeCount;
  commit: string;
  directivesByRule: RuleDirectiveCount[];
  findings: RuleFindings[];
  probedRules: ProbedRule[];
  reasons: ReasonCount[];
  selectorEntries: SelectorEntryFindings[];
  unparsedPaths: string[];
}

import type { RuleFindings } from "#src/models/sweeps/directives/RuleFindings";
import type { SelectorEntryFindings } from "#src/models/sweeps/directives/SelectorEntryFindings";

// The findings of the lint run grouped by the rule that reports them, and the selector-ban ones grouped by entry
export interface FindingTally {
  findings: RuleFindings[];
  selectorEntries: SelectorEntryFindings[];
}

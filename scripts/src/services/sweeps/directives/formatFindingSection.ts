import type { RuleFindings } from "#src/models/sweeps/directives/RuleFindings";
import type { SelectorEntryFindings } from "#src/models/sweeps/directives/SelectorEntryFindings";

import { formatSplitCount } from "#src/services/sweeps/directives/formatSplitCount";

// A selector-ban entry that reports nothing is clean, which is a finding of its own, not an unused entry
const formatEntryCounts = ({ generated, handWritten, list, message }: SelectorEntryFindings): string => {
  const counts = generated + handWritten === 0 ? "clean" : formatSplitCount({ generated, handWritten });
  return `    ${counts}  ${list ? `${list}: ${message}` : message}`;
};

// Every rule's findings, then the selector-ban entries beneath them
export const formatFindingSection = (findings: RuleFindings[], selectorEntries: SelectorEntryFindings[]): string[] => [
  ...findings.map(({ code, ...counts }) => `  ${formatSplitCount(counts)}  ${code}`),
  ...selectorEntries.map((entry) => formatEntryCounts(entry)),
];

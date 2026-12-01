import type { CensusReport } from "#src/models/sweeps/directives/CensusReport";
import type { DirectiveScopeCount } from "#src/models/sweeps/directives/DirectiveScopeCount";

import { NO_RULE_LABEL } from "#src/services/sweeps/directives/constants";
import { formatTable } from "#src/services/sweeps/directives/formatTable";

// One row of the directive table: the rule's name, then its counts by scope and in all
const formatCountRow = (rule: string, { block, file, line, total }: DirectiveScopeCount): string[] => [
  rule,
  `${line}`,
  `${block}`,
  `${file}`,
  `${total}`,
];

// The directives by rule and scope, the bare ones beneath them, and the files the parser could not read
export const formatDirectiveSection = ({ bareDirectives, directivesByRule, unparsedPaths }: CensusReport): string[] => {
  const rows = directivesByRule.map(({ rule, ...count }) => formatCountRow(rule, count));
  const bareRows = bareDirectives.total === 0 ? [] : [formatCountRow(NO_RULE_LABEL, bareDirectives)];
  const table = formatTable(["rule", "line", "block", "file", "total"], [...rows, ...bareRows]);
  const unreadLines = unparsedPaths.length === 0 ? [] : [`not read by the parser: ${unparsedPaths.join(", ")}`];
  return [...table, ...unreadLines].map((line) => `  ${line}`);
};

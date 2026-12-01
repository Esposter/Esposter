import type { ProbedRule } from "#src/models/sweeps/directives/ProbedRule";

import { ROOT_OXLINT_CONFIGURATION_FILE } from "#src/services/sweeps/directives/constants";
import { lintCopy } from "#src/services/sweeps/directives/lintCopy";
import { readOffRuleEntries } from "#src/services/sweeps/directives/readOffRuleEntries";
import { toLintCode } from "#src/services/sweeps/directives/toLintCode";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Every off rule of the root configuration turned on in the copy, linted once with all of them on, and the findings
// Each one reports
export const probeOffEntries = (tree: string): ProbedRule[] => {
  const rules = readOffRuleEntries(readFileSync(join(tree, ROOT_OXLINT_CONFIGURATION_FILE), "utf8"));
  if (rules.length === 0) return [];

  const diagnostics = lintCopy(tree, rules);
  return rules.map((rule) => {
    const code = toLintCode(rule);
    return { code, count: diagnostics.filter((diagnostic) => diagnostic.code === code).length, rule };
  });
};

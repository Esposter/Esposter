import type { SortingItem } from "#src/models/oxlint/sorting/SortingItem";
import type { Context, ESTree } from "@oxlint/plugins";

import { reportUnsorted } from "#src/services/oxlint/sorting/reportUnsorted";
import { checkHasCaseBody } from "#src/services/oxlint/sorting/rules/sortSwitchCase/checkHasCaseBody";
import { getCaseName } from "#src/services/oxlint/sorting/rules/sortSwitchCase/getCaseName";
import { splitRuns } from "#src/services/oxlint/sorting/splitRuns";

// Reports the tests of each run that sort out of order, and returns whether any run does
export const reportCaseTests = (context: Context, cases: ESTree.SwitchCase[]): boolean => {
  let hasUnsortedTests = false;
  for (const run of splitRuns(cases, checkHasCaseBody)) {
    const items: SortingItem[] = run.flatMap((caseNode) =>
      caseNode.test ? [{ evaluated: caseNode.test, name: getCaseName(context, caseNode), node: caseNode.test }] : [],
    );
    hasUnsortedTests = reportUnsorted(context, items) || hasUnsortedTests;
  }
  return hasUnsortedTests;
};

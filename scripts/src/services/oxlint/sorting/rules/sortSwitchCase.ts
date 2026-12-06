import type { Rule } from "@oxlint/plugins";

import { checkIsPureExpression } from "#src/services/oxlint/sorting/checkIsPureExpression";
import { checkIsConditionExpression } from "#src/services/oxlint/sorting/rules/sortSwitchCase/checkIsConditionExpression";
import { reportCaseBlocks } from "#src/services/oxlint/sorting/rules/sortSwitchCase/reportCaseBlocks";
import { reportCaseTests } from "#src/services/oxlint/sorting/rules/sortSwitchCase/reportCaseTests";
import { reportDefaultPlacement } from "#src/services/oxlint/sorting/rules/sortSwitchCase/reportDefaultPlacement";
import { defineRule } from "@oxlint/plugins";

// A switch's cases in three checks: the tests within each run of fallthrough cases, the default kept last in its run,
// And the case blocks (cases sharing one body) in order. A block that ends without a break or return stays last. A
// Switch with a test that runs code keeps its default and its blocks as written, since moving either moves that test,
// And a switch whose labels are not all literals keeps its blocks, since two of them can name the same value
const sortSwitchCase: Rule = defineRule({
  create(context) {
    return {
      SwitchStatement(node) {
        if (node.cases.length < 2) return;
        if (
          checkIsConditionExpression(node.discriminant) ||
          node.cases.some((caseNode) => caseNode.test && checkIsConditionExpression(caseNode.test))
        )
          return;
        const hasUnsortedTests = reportCaseTests(context, node.cases);
        if (node.cases.some((caseNode) => caseNode.test && !checkIsPureExpression(caseNode.test))) return;
        reportDefaultPlacement(context, node.cases);
        // Two identifiers or calls can name one value, and the first matching block runs, so only literal labels
        // Reorder
        if (node.cases.every((caseNode) => !caseNode.test || caseNode.test.type === "Literal"))
          reportCaseBlocks(context, node.cases, hasUnsortedTests);
      },
    };
  },
  meta: { fixable: "code", type: "suggestion" },
});

export default sortSwitchCase;

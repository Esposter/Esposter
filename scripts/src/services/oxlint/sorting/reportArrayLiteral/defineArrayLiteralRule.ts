import type { ESTree, Rule } from "@oxlint/plugins";

import { reportArrayLiteral } from "#src/services/oxlint/sorting/reportArrayLiteral";
import { defineRule } from "@oxlint/plugins";

export const defineArrayLiteralRule = (
  checkIsSortedArray: (node: ESTree.ArrayExpression | ESTree.NewExpression) => boolean,
  evaluatesElements: boolean,
): Rule =>
  defineRule({
    create(context) {
      const reportIfSorted = (node: ESTree.ArrayExpression | ESTree.NewExpression): void => {
        if (checkIsSortedArray(node)) reportArrayLiteral(context, node, evaluatesElements);
      };
      return { ArrayExpression: reportIfSorted, NewExpression: reportIfSorted };
    },
    meta: { fixable: "code", type: "suggestion" },
  });

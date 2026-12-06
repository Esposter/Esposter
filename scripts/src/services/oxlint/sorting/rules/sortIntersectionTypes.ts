import type { Rule } from "@oxlint/plugins";

import { createFirstVisitGuard } from "#src/services/oxlint/sorting/createFirstVisitGuard";
import { reportUnsorted } from "#src/services/oxlint/sorting/reportUnsorted";
import { checkHasCallableMember } from "#src/services/oxlint/sorting/rules/sortIntersectionTypes/checkHasCallableMember";
import { checkHasCallableType } from "#src/services/oxlint/sorting/rules/sortIntersectionTypes/checkHasCallableType";
import { defineRule } from "@oxlint/plugins";

// An intersection's members by their source text, skipping an intersection with a callable member, as
// Perfectionist's ignoreCallableTypes does by default
const sortIntersectionTypes: Rule = defineRule({
  create(context) {
    const checkIsFirstVisit = createFirstVisitGuard();
    return {
      TSIntersectionType(node) {
        if (!checkIsFirstVisit(node)) return;
        if (node.types.some((type) => checkHasCallableType(type, checkHasCallableMember))) return;
        reportUnsorted(
          context,
          node.types.map((type) => ({
            name: context.sourceCode.getText(type).replace(/^\s*[&|]\s*/u, ""),
            node: type,
          })),
        );
      },
    };
  },
  meta: { fixable: "code", type: "suggestion" },
});

export default sortIntersectionTypes;

import type { Rule } from "@oxlint/plugins";

import { checkStatesDirectiveKind } from "#src/services/oxlint/comments/checkStatesDirectiveKind";
import { DIRECTIVE_KIND_MESSAGE, DIRECTIVE_REGEX } from "#src/services/oxlint/comments/constants";
import { readDirectiveReason } from "#src/services/oxlint/comments/readDirectiveReason";
import { defineRule } from "@oxlint/plugins";

// Reports a directive whose stated reason does not admit it: no kind opens it, or its loop shape or upstream tracker
// Reference is missing. A directive with no reason is require-directive-reason's report, so it is left to that rule
export const requireDirectiveKind: Rule = defineRule({
  create(context) {
    return {
      "Program:exit"() {
        for (const comment of context.sourceCode.getAllComments())
          if (
            DIRECTIVE_REGEX.test(comment.value) &&
            readDirectiveReason(comment.value) !== "" &&
            !checkStatesDirectiveKind(comment.value)
          )
            context.report({ loc: comment.loc, message: DIRECTIVE_KIND_MESSAGE });
      },
    };
  },
  meta: { type: "suggestion" },
});

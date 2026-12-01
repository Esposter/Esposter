import type { ESTree, Rule } from "@oxlint/plugins";

import { checkIsCarriedBinding } from "#src/services/oxlint/sequentialLoops/checkIsCarriedBinding";
import { checkIsGuardedExit } from "#src/services/oxlint/sequentialLoops/checkIsGuardedExit";
import { checkIsRetryTry } from "#src/services/oxlint/sequentialLoops/checkIsRetryTry";
import { NO_AWAIT_IN_LOOP_MESSAGE } from "#src/services/oxlint/sequentialLoops/constants";
import { createReadReference } from "#src/services/oxlint/sequentialLoops/createReadReference";
import { readDerivation } from "#src/services/oxlint/sequentialLoops/readDerivation";
import { readEnclosingLoop } from "#src/services/oxlint/sequentialLoops/readEnclosingLoop";
import { defineRule } from "@oxlint/plugins";

// The loops an await can be in, as a descendant selector, so the rule is called only for a node inside one of them
const LOOP_SELECTOR = ":matches(DoWhileStatement, ForInStatement, ForOfStatement, ForStatement, WhileStatement)";
// Reports an await in a loop's test, update or body unless the loop's own text shows a dependency through that await:
// A binding the await sets and the next iteration reads, an if that leaves the loop on the answer, or a try that leaves
// It on success. Each await is judged alone, so an unrelated await beside a dependency is still reported. A `for await`
// Head in a loop is reported as the stock rule reports it, since no form reads an iterator's own await
export const noAwaitInLoop: Rule = defineRule({
  create(context) {
    const { sourceCode } = context;
    const readReference = createReadReference(sourceCode);
    return {
      [`${LOOP_SELECTOR} AwaitExpression`](node: ESTree.AwaitExpression) {
        const loop = readEnclosingLoop(node);
        if (loop === undefined || checkIsRetryTry(loop, node)) return;
        const derivation = readDerivation(loop, node, sourceCode, readReference);
        if (
          checkIsCarriedBinding(loop, node, derivation, sourceCode, readReference) ||
          checkIsGuardedExit(loop, node, derivation, sourceCode, readReference)
        )
          return;
        context.report({ message: NO_AWAIT_IN_LOOP_MESSAGE, node });
      },
      [`${LOOP_SELECTOR} ForOfStatement`](node: ESTree.ForOfStatement) {
        if (node.await && readEnclosingLoop(node) !== undefined)
          context.report({ message: NO_AWAIT_IN_LOOP_MESSAGE, node });
      },
    };
  },
  meta: { type: "suggestion" },
});

import type { LoopStatement } from "#src/models/oxlint/sequentialLoops/LoopStatement";
import type { ESTree } from "@oxlint/plugins";

import { checkLeavesLoop } from "#src/services/oxlint/sequentialLoops/checkLeavesLoop";
import { readEnclosingTryBlock } from "#src/services/oxlint/sequentialLoops/readEnclosingTryBlock";

// Whether the await sits in a try block that leaves the loop on success: a return or a break directly in the block,
// After the statement holding the await. A throw is not a success, so it does not count, and the await runs again only
// When it throws, which is the retry
export const checkIsRetryTry = (loop: LoopStatement, awaitNode: ESTree.AwaitExpression): boolean => {
  const tryBlock = readEnclosingTryBlock(awaitNode, loop);
  if (tryBlock === undefined) return false;
  const [block, statement] = tryBlock;
  const statements: ESTree.Node[] = block.body;
  return statements
    .slice(statements.indexOf(statement))
    .some((node) => node.type !== "ThrowStatement" && checkLeavesLoop(node, loop));
};

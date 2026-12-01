import type { LoopStatement } from "#src/models/oxlint/sequentialLoops/LoopStatement";
import type { ESTree } from "@oxlint/plugins";

import { checkIsFunction } from "#src/services/oxlint/sequentialLoops/checkIsFunction";
import { checkIsLoop } from "#src/services/oxlint/sequentialLoops/checkIsLoop";
import { checkIsLoopedBy } from "#src/services/oxlint/sequentialLoops/checkIsLoopedBy";

// The innermost loop whose iteration the node is part of, with no function between the two. A `for await` body absorbs
// Its awaits, as the stock rule does, so an await in one is judged by no loop outside it
export const readEnclosingLoop = (node: ESTree.Node): LoopStatement | undefined => {
  let child = node;
  let parent = node.parent;
  while (parent && !checkIsFunction(parent)) {
    if (checkIsLoop(parent) && checkIsLoopedBy(parent, child)) return parent;
    if (parent.type === "ForOfStatement" && parent.await && child === parent.body) return undefined;
    child = parent;
    parent = parent.parent;
  }
  return undefined;
};

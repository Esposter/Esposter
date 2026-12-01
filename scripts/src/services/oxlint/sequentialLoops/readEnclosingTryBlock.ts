import type { LoopStatement } from "#src/models/oxlint/sequentialLoops/LoopStatement";
import type { ESTree } from "@oxlint/plugins";

// The try block holding the await, with the statement of that block the await sits in, when such a try is inside the
// Loop
export const readEnclosingTryBlock = (
  awaitNode: ESTree.AwaitExpression,
  loop: LoopStatement,
): [ESTree.BlockStatement, ESTree.Node] | undefined => {
  let child: ESTree.Node = awaitNode;
  let parent: ESTree.Node | undefined = awaitNode.parent;
  while (parent && parent !== loop) {
    const container: ESTree.Node | undefined = parent.parent ?? undefined;
    if (parent.type === "BlockStatement" && container?.type === "TryStatement" && container.block === parent)
      return [parent, child];
    child = parent;
    parent = parent.parent ?? undefined;
  }
  return undefined;
};

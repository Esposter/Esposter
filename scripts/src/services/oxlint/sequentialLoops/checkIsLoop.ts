import type { LoopStatement } from "#src/models/oxlint/sequentialLoops/LoopStatement";
import type { ESTree } from "@oxlint/plugins";

// A `for await` is not a loop of its own, as in the stock rule: an await in its body is in a loop only when a plain
// Loop encloses it, so the enclosing plain loop judges it
export const checkIsLoop = (node: ESTree.Node): node is LoopStatement =>
  node.type === "DoWhileStatement" ||
  (node.type === "ForOfStatement" && !node.await) ||
  node.type === "ForInStatement" ||
  node.type === "ForStatement" ||
  node.type === "WhileStatement";

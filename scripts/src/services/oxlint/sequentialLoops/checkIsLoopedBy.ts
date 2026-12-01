import type { LoopStatement } from "#src/models/oxlint/sequentialLoops/LoopStatement";
import type { ESTree } from "@oxlint/plugins";

// Whether a child runs once per iteration of a loop: a `for` loop's test, update or body, a while or do-while test or
// Body, and a for-in or for-of body. A `for` initializer and a for-of iterable run once, before the first iteration
export const checkIsLoopedBy = (loop: LoopStatement, child: ESTree.Node): boolean => {
  if (loop.type === "ForStatement") return child === loop.test || child === loop.update || child === loop.body;
  if (loop.type === "ForInStatement" || loop.type === "ForOfStatement") return child === loop.body;
  return child === loop.test || child === loop.body;
};

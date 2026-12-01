import type { LoopStatement } from "#src/models/oxlint/sequentialLoops/LoopStatement";
import type { ESTree } from "@oxlint/plugins";

import { checkIsFunction } from "#src/services/oxlint/sequentialLoops/checkIsFunction";
import { checkIsLoop } from "#src/services/oxlint/sequentialLoops/checkIsLoop";

// Whether a statement leaves the loop it sits in. A return or a throw does, from anywhere in the loop but a nested
// Function. An unlabelled break does only when no loop, `for await` or switch sits between it and the loop, since any
// Of them would take it
export const checkLeavesLoop = (statement: ESTree.Node, loop: LoopStatement): boolean => {
  if (statement.type === "BreakStatement") {
    if (statement.label) return false;
  } else if (statement.type !== "ReturnStatement" && statement.type !== "ThrowStatement") return false;

  let parent: ESTree.Node | undefined = statement.parent;
  while (parent !== loop) {
    if (!parent || checkIsFunction(parent)) return false;
    // A for await is left out by checkIsLoop, so it is named by type, before the guard narrows that type away
    const isBreakTarget = parent.type === "ForOfStatement" || parent.type === "SwitchStatement" || checkIsLoop(parent);
    if (statement.type === "BreakStatement" && isBreakTarget) return false;
    parent = parent.parent ?? undefined;
  }
  return true;
};

import type { Derivation } from "#src/models/oxlint/sequentialLoops/Derivation";
import type { LoopStatement } from "#src/models/oxlint/sequentialLoops/LoopStatement";
import type { ReadReference } from "#src/models/oxlint/sequentialLoops/ReadReference";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { checkLeavesLoop } from "#src/services/oxlint/sequentialLoops/checkLeavesLoop";
import { checkReadsDerived } from "#src/services/oxlint/sequentialLoops/checkReadsDerived";
import { readSubtree } from "#src/services/oxlint/sequentialLoops/readSubtree";

// Whether an if in the loop body tests the await's result, or a binding it reached, and its consequent leaves the loop.
// The loop then stops at the first answer, so the awaits after it must not run
export const checkIsGuardedExit = (
  loop: LoopStatement,
  awaitNode: ESTree.AwaitExpression,
  derivation: Derivation,
  sourceCode: SourceCode,
  readReference: ReadReference,
): boolean =>
  readSubtree(loop.body, sourceCode).some(
    (node) =>
      node.type === "IfStatement" &&
      checkReadsDerived(readSubtree(node.test, sourceCode), awaitNode, derivation.derived, readReference) &&
      readSubtree(node.consequent, sourceCode).some((statement) => checkLeavesLoop(statement, loop)),
  );

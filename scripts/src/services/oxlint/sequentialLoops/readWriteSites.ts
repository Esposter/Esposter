import type { LoopStatement } from "#src/models/oxlint/sequentialLoops/LoopStatement";
import type { ReadReference } from "#src/models/oxlint/sequentialLoops/ReadReference";
import type { WriteSite } from "#src/models/oxlint/sequentialLoops/WriteSite";
import type { SourceCode } from "@oxlint/plugins";

import { readSubtree } from "#src/services/oxlint/sequentialLoops/readSubtree";
import { readWrittenVariables } from "#src/services/oxlint/sequentialLoops/readWrittenVariables";

// Every place inside a loop that writes a binding, with the expression the value comes from, so a value is derived
// From an await only when that expression reads it. A declaration or a loop head writes its own bindings
export const readWriteSites = (
  loop: LoopStatement,
  sourceCode: SourceCode,
  readReference: ReadReference,
): WriteSite[] =>
  readSubtree(loop, sourceCode).flatMap((node): WriteSite[] => {
    switch (node.type) {
      case "AssignmentExpression":
        return [{ source: node.right, targets: readWrittenVariables(node.left, loop, sourceCode, readReference) }];
      case "ForInStatement":
      case "ForOfStatement":
        return [{ source: node.right, targets: readWrittenVariables(node.left, loop, sourceCode, readReference) }];
      case "UpdateExpression":
        return [{ targets: readWrittenVariables(node.argument, loop, sourceCode, readReference) }];
      case "VariableDeclarator":
        return node.init ? [{ source: node.init, targets: sourceCode.getDeclaredVariables(node) }] : [];
      default:
        return [];
    }
  });

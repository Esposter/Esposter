import type { LoopStatement } from "#src/models/oxlint/sequentialLoops/LoopStatement";
import type { ReadReference } from "#src/models/oxlint/sequentialLoops/ReadReference";
import type { ESTree, SourceCode, Variable } from "@oxlint/plugins";

import { checkIsKeyedByLoop } from "#src/services/oxlint/sequentialLoops/checkIsKeyedByLoop";
import { checkIsMemberObject } from "#src/services/oxlint/sequentialLoops/checkIsMemberObject";
import { readSubtree } from "#src/services/oxlint/sequentialLoops/readSubtree";

// The bindings a write target writes: each identifier the target assigns, and the object a member write mutates unless
// The loop keys that member by its own binding. A key or an index is read, not written
export const readWrittenVariables = (
  target: ESTree.Node,
  loop: LoopStatement,
  sourceCode: SourceCode,
  readReference: ReadReference,
): Variable[] =>
  readSubtree(target, sourceCode).flatMap((node) => {
    const reference = readReference(node);
    const variable = reference?.resolved;
    const isWritten =
      reference?.isWrite() || (checkIsMemberObject(node) && !checkIsKeyedByLoop(node, loop, sourceCode, readReference));
    return variable && isWritten ? [variable] : [];
  });

import type { LoopStatement } from "#src/models/oxlint/sequentialLoops/LoopStatement";
import type { ReadReference } from "#src/models/oxlint/sequentialLoops/ReadReference";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { checkIsOutside } from "#src/services/oxlint/sequentialLoops/checkIsOutside";
import { readSubtree } from "#src/services/oxlint/sequentialLoops/readSubtree";

// Whether the member an object sits in is keyed by a binding the loop declares, so each iteration writes an element of
// Its own and not one an earlier iteration wrote
export const checkIsKeyedByLoop = (
  object: ESTree.Node,
  loop: LoopStatement,
  sourceCode: SourceCode,
  readReference: ReadReference,
): boolean => {
  const { parent } = object;
  return (
    parent?.type === "MemberExpression" &&
    parent.computed &&
    readSubtree(parent.property, sourceCode).some((node) => {
      const variable = readReference(node)?.resolved;
      return variable ? variable.identifiers.some((identifier) => !checkIsOutside(identifier, loop)) : false;
    })
  );
};

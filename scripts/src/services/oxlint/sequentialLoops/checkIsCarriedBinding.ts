import type { Derivation } from "#src/models/oxlint/sequentialLoops/Derivation";
import type { LoopStatement } from "#src/models/oxlint/sequentialLoops/LoopStatement";
import type { ReadReference } from "#src/models/oxlint/sequentialLoops/ReadReference";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { checkIsOutside } from "#src/services/oxlint/sequentialLoops/checkIsOutside";
import { readSubtree } from "#src/services/oxlint/sequentialLoops/readSubtree";

// The expressions a loop runs on each iteration in its own header: the test, and a `for` loop's update
const readHeaderNodes = (loop: LoopStatement): ESTree.Node[] => {
  if (loop.type === "ForStatement") return [loop.test, loop.update].flatMap((node) => (node ? [node] : []));
  return loop.type === "ForInStatement" || loop.type === "ForOfStatement" ? [] : [loop.test];
};
// Whether the await sets a binding declared outside the loop body that the next iteration reads: the loop's own test
// Or update reads it, or the arguments of the await's call do. Only a binding every write to which comes from the
// Await's result is carried, so a reset from elsewhere in the loop leaves the reads as the loop's own start
export const checkIsCarriedBinding = (
  loop: LoopStatement,
  awaitNode: ESTree.AwaitExpression,
  derivation: Derivation,
  sourceCode: SourceCode,
  readReference: ReadReference,
): boolean => {
  const { argument } = awaitNode;
  const argumentNodes = argument.type === "CallExpression" ? argument.arguments : [];
  return [...readHeaderNodes(loop), ...argumentNodes]
    .flatMap((node) => readSubtree(node, sourceCode))
    .some((node) => {
      const variable = readReference(node)?.resolved;
      if (!variable || !derivation.derived.has(variable) || derivation.otherWrites.has(variable)) return false;
      const [declaration] = variable.identifiers;
      return declaration !== undefined && checkIsOutside(declaration, loop.body);
    });
};

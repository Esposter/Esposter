import type { ReadReference } from "#src/models/oxlint/sequentialLoops/ReadReference";
import type { ESTree, Variable } from "@oxlint/plugins";

// Whether any of the nodes is the await itself or reads a binding the await's result has reached
export const checkReadsDerived = (
  nodes: ESTree.Node[],
  awaitNode: ESTree.Node,
  derived: Set<Variable>,
  readReference: ReadReference,
): boolean =>
  nodes.some((node) => {
    if (node === awaitNode) return true;
    const variable = readReference(node)?.resolved;
    return variable ? derived.has(variable) : false;
  });

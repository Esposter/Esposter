import type { ESTree, SourceCode } from "@oxlint/plugins";

import { checkIsNode } from "#src/services/oxlint/shared/checkIsNode";

// The node and every node under it, in source order, walked through the visitor keys of the file's own parser
export const readSubtree = (node: ESTree.Node, sourceCode: SourceCode): ESTree.Node[] => {
  const children = (sourceCode.visitorKeys[node.type] ?? []).flatMap((key) => {
    const value: unknown = Reflect.get(node, key);
    return (Array.isArray(value) ? value : [value]).filter((item): item is ESTree.Node => checkIsNode(item));
  });
  return [node, ...children.flatMap((child) => readSubtree(child, sourceCode))];
};

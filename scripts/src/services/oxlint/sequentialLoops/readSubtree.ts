import type { ESTree, SourceCode } from "@oxlint/plugins";

// Whether a value read from a node's field is a node, which a field holding an array or a scalar may be
const checkIsNode = (value: unknown): value is ESTree.Node =>
  value instanceof Object && "type" in value && typeof value.type === "string";
// The node and every node under it, in source order, walked through the visitor keys of the file's own parser
export const readSubtree = (node: ESTree.Node, sourceCode: SourceCode): ESTree.Node[] => {
  const children = (sourceCode.visitorKeys[node.type] ?? []).flatMap((key) => {
    const value: unknown = Reflect.get(node, key);
    return (Array.isArray(value) ? value : [value]).filter((item): item is ESTree.Node => checkIsNode(item));
  });
  return [node, ...children.flatMap((child) => readSubtree(child, sourceCode))];
};

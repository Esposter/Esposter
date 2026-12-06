import type { ESTree } from "@oxlint/plugins";

export const computeArrayElements = (
  node: ESTree.ArrayExpression | ESTree.NewExpression,
): ESTree.ArrayExpressionElement[] | undefined => {
  if (node.type === "ArrayExpression") return node.elements;
  if (node.callee.type === "Identifier" && node.callee.name === "Array") return node.arguments;
  return undefined;
};

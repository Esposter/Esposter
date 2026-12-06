import type { ESTree } from "@oxlint/plugins";

// The elements of an array passed as the first argument of `new Set(...)`. A set's order is not what a program reads,
// So its elements sort even when they run code
export const checkIsSetArgument = (node: ESTree.ArrayExpression | ESTree.NewExpression): boolean => {
  const { parent } = node;
  return (
    parent.type === "NewExpression" &&
    parent.callee.type === "Identifier" &&
    parent.callee.name === "Set" &&
    parent.arguments[0] === node
  );
};

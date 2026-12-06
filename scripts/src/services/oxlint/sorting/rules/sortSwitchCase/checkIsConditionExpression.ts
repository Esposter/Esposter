import type { ESTree } from "@oxlint/plugins";

// A condition in a switch makes its cases order-free, so perfectionist leaves the whole switch alone
export const checkIsConditionExpression = (node: ESTree.Expression): boolean => {
  switch (node.type) {
    case "BinaryExpression":
    case "LogicalExpression":
      return true;
    case "Literal":
      return typeof node.value === "boolean";
    case "UnaryExpression":
      return node.operator === "!";
    default:
      return false;
  }
};

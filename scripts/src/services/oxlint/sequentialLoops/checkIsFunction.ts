import type { ESTree } from "@oxlint/plugins";

// A function's body runs when it is called, so an await in one is not the loop's own
export const checkIsFunction = (node: ESTree.Node): boolean =>
  node.type === "ArrowFunctionExpression" || node.type === "FunctionDeclaration" || node.type === "FunctionExpression";

import type { ESTree } from "@oxlint/plugins";

// `Number(x)`, and with `allowNew`, `new RegExp(x)`: the call of a global by its own name
export const checkIsGlobalCall = (node: ESTree.Expression, name: string, allowNew = false): boolean =>
  (node.type === "CallExpression" || (allowNew && node.type === "NewExpression")) &&
  node.callee.type === "Identifier" &&
  node.callee.name === name;
